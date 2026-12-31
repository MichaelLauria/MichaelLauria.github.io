// Offline assisted-motion study. Input positions are metres, z-up. No run-time engine required.
#include <Jolt/Jolt.h>
#include <Jolt/RegisterTypes.h>
#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemSingleThreaded.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/BroadPhase/BroadPhaseLayerInterfaceTable.h>
#include <Jolt/Physics/Collision/BroadPhase/ObjectVsBroadPhaseLayerFilterTable.h>
#include <Jolt/Physics/Collision/ObjectLayerPairFilterTable.h>
#include <Jolt/Physics/Collision/Shape/CapsuleShape.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/Collision/Shape/SphereShape.h>
#include <Jolt/Physics/Constraints/PointConstraint.h>
#include <Jolt/Physics/Constraints/HingeConstraint.h>
#include <cmath>
#include <Jolt/Physics/Collision/ContactListener.h>
#include <iomanip>
#include <string>
#include <fstream>
#include <iostream>
#include <algorithm>
using namespace JPH;
using V=Vec3; using Q=Quat;
struct Pose {V p; Q q;};
constexpr int count=28;int samples;
Pose f[2600][count];
Body* bodies[count];
float mass[count];
struct Joint { HingeConstraint* h; int i; };
std::vector<Joint> motors;
V delta(Q now,Q prev) {
 Q d=(now*prev.Conjugated()).Normalized();
 if(d.GetW()<0)d=-d;
 V axis;float angle;d.GetAxisAngle(axis,angle);
 return axis*angle;
}
V cap(V v,float m) {return v.LengthSq()>m*m ? v.Normalized()*m : v;}
// Contact manifolds are sampled before the solver corrects penetration.
// Ignore speculative contacts when computing depth. Distances below are in cm.
struct Listener final : ContactListener {
 float depth=0,ground=0; int first=-1,second=-1;
 void read(const Body &a,const Body &b,const ContactManifold &m){
  float v=m.mPenetrationDepth*100;
  if(a.IsStatic()||b.IsStatic()){ground=std::max(ground,v);return;}
  if(v>depth){depth=v;first=a.GetUserData();second=b.GetUserData();}
 }
 void OnContactAdded(const Body&a,const Body&b,const ContactManifold&m,ContactSettings&) override{read(a,b,m);}
 void OnContactPersisted(const Body&a,const Body&b,const ContactManifold&m,ContactSettings&) override{read(a,b,m);}
};
struct Parameters{
 float friction,tracking,damping,bend,twist,response,legLimit,armLimit,link,pressure;
 int substeps;
} par;
struct Hold{int i,j;float start,end;int hits=0,total=0;float sum=0,worst=0;};
Hold holds[3];
float ramp(float x,float a,float b){float k=std::clamp((x-a)/(b-a),0.f,1.f);return k*k*(3-2*k);}
#include "paths.inl"
float reach(int b){constexpr float h[]={.14,0,.128,.118,.05,.193,.193,.071,.128,.118,.05,.193,.193,.071};return h[b%14];}
float radius(int b){constexpr float r[]={.125,.098,.058,.043,.031,.083,.056,.041,.058,.043,.031,.083,.056,.041};return r[b%14];}
// Closest centerline points on the cylinders. The trunk uses a short vertical axis.
V gapVector(int i,int j){
 auto a=bodies[i],b=bodies[j];V m=a->GetPosition(),n=b->GetPosition();
 V u=a->GetRotation()*V::sAxisY(),v=b->GetRotation()*(j%14?V::sAxisY():V::sAxisZ());
 V p=m,q=n;
 for(int k=0;k<3;k++){
  q=n+v*std::clamp((p-n).Dot(v),-reach(j),reach(j));
  p=m+u*std::clamp((q-m).Dot(u),-reach(i),reach(i));
 }
 return q-p;
}
void bake(const std::string &input,const std::string &output){
 std::ifstream in(input);
 if(!(in>>samples)||samples<2||samples>2600)std::abort();
 for(int k=0;k<samples;k++)for(auto &pose:f[k]){
  float x,y,z,a,b,c,d; if(!(in>>x>>y>>z>>a>>b>>c>>d))std::abort();
  pose={V(x,y,z),Q(a,b,c,d).Normalized()};
 }
 Listener listener;
 TempAllocatorImpl alloc(24*1024*1024);
 JobSystemSingleThreaded jobs(1024);
 ObjectLayerPairFilterTable filter(3);
 filter.EnableCollision(0,1);filter.EnableCollision(0,2);filter.EnableCollision(1,2);
 BroadPhaseLayerInterfaceTable bp(3,3);
 for(int i=0;i<3;i++)bp.MapObjectToBroadPhaseLayer(i,BroadPhaseLayer(i));
 ObjectVsBroadPhaseLayerFilterTable test(bp,3,filter,3);
 PhysicsSystem sys;sys.Init(256,0,4096,2048,bp,test,filter);
 sys.SetContactListener(&listener);
 sys.SetGravity(V(0,0,-9.81f));
 auto settings=sys.GetPhysicsSettings();
 settings.mPenetrationSlop=.001f; settings.mSpeculativeContactDistance=.012f;
 settings.mNumVelocitySteps=22;settings.mNumPositionSteps=10;settings.mBaumgarte=.32f;
 sys.SetPhysicsSettings(settings);
 auto &bi=sys.GetBodyInterface();
 BodyCreationSettings mat(new BoxShape(V(5,5,.06f),.008f),V(0,0,-.06f),Q::sIdentity(),EMotionType::Static,0);
 mat.mFriction=1.1f;auto ground=bi.CreateBody(mat);bi.AddBody(ground->GetID(),EActivation::DontActivate);
 auto body=[&](int i,const Shape* shape,float m){
  auto &init=f[0][i];
  BodyCreationSettings c(shape,init.p,init.q,EMotionType::Dynamic,1+i/14);
  c.mOverrideMassProperties=EOverrideMassProperties::CalculateInertia;
  c.mMassPropertiesOverride.mMass=mass[i]=m;c.mUserData=i;c.mFriction=par.friction;c.mAllowSleeping=false;c.mRestitution=0;
  bodies[i]=bi.CreateBody(c);bi.AddBody(bodies[i]->GetID(),EActivation::Activate);
 };
 auto ball=[&](Body* b,Body* a,V off,V other){
  PointConstraintSettings p;p.mSpace=EConstraintSpace::LocalToBodyCOM;p.mPoint1=off;p.mPoint2=other;
  auto c=static_cast<PointConstraint*>(p.Create(*b,*a));sys.AddConstraint(c);return c;
 };
 for(int base:{0,14}){
  body(base,new BoxShape(V(.154,.115,.261),.091f),36);
  body(base+1,new SphereShape(.098f),5);
  ball(bodies[base],bodies[base+1],V(0,0,.245),V(0,-.198,0));
  for(int side:{0,1})for(int leg:{0,1}){
   int j=base+2+side*6+leg*3;
   float u=leg?.215:.15,v=leg?.205:.13;
   body(j,new CapsuleShape(u-.022f,leg?.083f:.058f),leg?8.3:2.4);
   body(j+1,new CapsuleShape(v-.012f,leg?.056f:.043f),leg?3.9:1.6);
   body(j+2,new CapsuleShape(leg?.071f:.050f,leg?.041f:.031f),leg?1.25:.72);
   ball(bodies[base],bodies[j],V((side?-1:1)*(leg?.10:.185),0,leg?-.245:.245),V(0,-u,0));
   HingeConstraintSettings s;s.mSpace=EConstraintSpace::LocalToBodyCOM;
   s.mHingeAxis1=s.mHingeAxis2=V::sAxisX();s.mNormalAxis1=s.mNormalAxis2=V::sAxisY();
   s.mPoint1=V(0,u,0);s.mPoint2=V(0,-v,0);s.mLimitsMin=0;s.mLimitsMax=leg?par.legLimit:par.armLimit;
   s.mMotorSettings=MotorSettings(par.bend,.95f);s.mMotorSettings.SetTorqueLimit(leg?120:58);
   auto h=static_cast<HingeConstraint*>(s.Create(*bodies[j],*bodies[j+1]));
   h->SetMotorState(EMotorState::Position);sys.AddConstraint(h);motors.push_back({h,j});
   ball(bodies[j+1],bodies[j+2],V(0,v,0),V(0,leg?-.064:-.07,leg?.0215:.0095));
  }
 }
 sys.OptimizeBroadPhase();
 constexpr float dt=1.f/120;
 bool save=!output.empty();std::ofstream out,events;
 if(save){out.open(output+".txt");events.open(output+".csv");}
 float peak=0,matPeak=0,meanDepth=0,maxStep=0,jerk=0,settle=0,poseError=0,angleMax=0,finish=0,support=0;
 int over=0;V last[count],vel[count];int when=0;
 for(int n=-100;n<samples+60;n++){
  int k=std::clamp(n,0,samples-1),prev=n>=samples?k:std::max(k-1,0);float t=k*dt;
  for(auto m:motors){
    V u=f[k][m.i].q*V::sAxisY(),v=f[k][m.i+1].q*V::sAxisY();
    m.h->SetTargetAngle(std::acos(std::clamp(u.Dot(v),-1.f,1.f)));
  }
  for(int i=0;i<count;i++){
    auto &now=f[k][i],&old=f[prev][i];auto b=bodies[i];
    float g=i>=14?30:37; if(i%14==0)g=39;

    g*=par.tracking;
    V v=(now.p-old.p)/dt;
    V accel=(now.p+steer(i,t)-b->GetPosition())*(g*g)+(v-b->GetLinearVelocity())*(par.damping*g);
    b->AddForce(cap(accel,105)*mass[i]);
    V w=delta(now.q,old.q)/dt;
    float freq=(i%14==0?51:par.twist);
    V desired=cap(w+delta(now.q,b->GetRotation())*freq,15);
    // Damped orientation drive. Jolt resolves motor, collision, and joint impulses afterward.
    b->SetAngularVelocity(b->GetAngularVelocity()*(1-par.response)+desired*par.response);
  }
  for(auto &h:holds){
    float w=ramp(t,h.start-.4f,h.start)*(1-ramp(t,h.end,h.end+.38f));
    if(w==0)continue;
    if(h.j<0){bodies[h.i]->AddForce(V(0,0,-w*par.pressure));continue;}
    V delta=gapVector(h.i,h.j);float dist=delta.Length();
    V dir=delta.NormalizedOr(V::sAxisZ());
    float relative=(bodies[h.j]->GetLinearVelocity()-bodies[h.i]->GetLinearVelocity()).Dot(dir);
    float a=std::clamp((dist-radius(h.i)-radius(h.j)+.016f)*par.link+relative*35.f,0.f,155.f);
    V force=dir*(a*w);
    bodies[h.i]->AddForce(force);bodies[h.j]->AddForce(-force);
  }
  listener.depth=listener.ground=0;
  if(sys.Update(dt,par.substeps,&alloc,&jobs)!=EPhysicsUpdateError::None)std::abort();
  if(n<0)continue;
  if(n>=samples){
    for(int j:{0,14})settle=std::max(settle,(bodies[j]->GetPosition()-last[j]).Length()*100);
    continue;
  }
  if(listener.depth>peak){peak=listener.depth;when=n;}
  matPeak=std::max(matPeak,listener.ground);meanDepth+=listener.depth*listener.depth;
  for(auto &h:holds){
    bool hit=sys.WereBodiesInContact(bodies[h.i]->GetID(),(h.j<0?ground:bodies[h.j])->GetID());
    if(save)events<<int(hit)<<',';
    if(t+.0001f<h.start||t>h.end+.0001f)continue;
    h.total++;h.hits+=hit;
    float gap;
    if(h.j<0){
     auto b=bodies[h.i];gap=b->GetPosition().GetZ()-std::abs((b->GetRotation()*V::sAxisY()).GetZ())*reach(h.i)-radius(h.i);
    }else gap=gapVector(h.i,h.j).Length()-radius(h.i)-radius(h.j);
    gap=hit?0:std::max(0.f,gap)*100;
    h.sum+=gap;h.worst=std::max(h.worst,gap);
  }
  if(save)events<<listener.depth;
  for(auto m:motors){
   float angle=m.h->GetCurrentAngle()*57.29578f;
   float limit=(m.i==2||m.i==8||m.i==16||m.i==22)?154.13f:152.41f;
   float excess=std::max({0.f,-angle,angle-limit});angleMax=std::max(angleMax,excess);
   if(excess>.25f)++over;
   if(save)events<<','<<angle;
  }
  if(save)events<<'\n';
  for(int i=0;i<count;i++){
   V pos=bodies[i]->GetPosition();
   float err=(pos-f[k][i].p).Length()*100;
   poseError+=err*err;
   if(n==samples-1)finish+=err*err;
    if(n>0){
     V d=pos-last[i];maxStep=std::max(maxStep,d.Length()*100);
     if(n>1)jerk+=(d-vel[i]).LengthSq();
     vel[i]=d;
    }
    last[i]=pos;
  }
  if(!save)continue;
  for(auto b:bodies){
    auto p=b->GetPosition();auto q=b->GetRotation();
    out<<p.GetX()<<' '<<p.GetY()<<' '<<p.GetZ()<<' '<<q.GetX()<<' '<<q.GetY()<<' '<<q.GetZ()<<' '<<q.GetW()<<' ';
  }
  out<<"0 0\n";
 }
 std::cout<<std::setprecision(8)<<peak<<' '<<matPeak<<' '<<sqrt(meanDepth/samples)<<' '<<maxStep<<' '<<sqrt(jerk/(count*(samples-2)))*14400<<' '<<settle<<' '<<sqrt(poseError/(samples*count))<<' '<<sqrt(finish/count)<<' '<<over<<' '<<angleMax<<' '<<when/120.f;
 for(auto &h:holds)std::cout<<' '<<h.hits/float(h.total)<<' '<<h.sum/h.total<<' '<<h.worst;
 std::cout<<'\n';
}
int main(int argc,char **argv){
 if(argc!=3)return 2;
 if(!(std::cin>>par.friction>>par.tracking>>par.damping>>par.bend>>par.twist>>par.response>>par.legLimit>>par.armLimit>>par.link>>par.pressure>>par.substeps))return 2;
 for(auto &h:holds)if(!(std::cin>>h.i>>h.j>>h.start>>h.end))return 2;
 for(auto &x:guide)if(!(std::cin>>x))return 2;
 RegisterDefaultAllocator();Factory::sInstance=new Factory();RegisterTypes();
 bake(argv[1],std::string(argv[2])!="-"?argv[2]:"");
 UnregisterTypes();delete Factory::sInstance;Factory::sInstance=nullptr;return 0;
}
