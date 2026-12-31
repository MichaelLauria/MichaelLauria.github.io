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
constexpr int count=28, samples=1441;
Pose f[samples][count];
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
 float friction=.75f, tracking=1, damping=1.63f, bend=7, twist=36, lift=54, response=.48f, pivot=0, reach=0, arc=0, knee=0, gripOffset=0, legLimit=2.66f, armLimit=2.69f,gripHold=6.575f;
 int substeps=1;
 float breakForce=0; // Optional point-constraint force threshold in newtons. Zero keeps the prescribed release.
} par;
float ramp(float x,float a,float b){float k=std::clamp((x-a)/(b-a),0.f,1.f);return k*k*(3-2*k);}
void bake(const std::string &output){
 std::ifstream in("targets.txt");
 for(auto &frame:f)for(auto &pose:frame){
  float x,y,z,a,b,c,d; if(!(in>>x>>y>>z>>a>>b>>c>>d))std::abort();
  pose={V(x,y,z),Q(a,b,c,d).Normalized()};
 }
 for(int n=0;n<samples;++n){
   float t=n/120.f;
   float turn=ramp(t,6.7,8.3)*(1-ramp(t,8.3,10.7));
   f[n][13].p+=V(.01f*par.reach,0,0)*ramp(t,4.5,6.4)*(1-ramp(t,7.37,8));
   for(int i:{11,12,13})f[n][i].p+=V(0,0,.01f*par.arc)*turn;
   for(int i:{5,6,7})f[n][i].p+=V(.01f*par.pivot,0,0)*ramp(t,2.5,3.75)*(1-ramp(t,7.5,9.1));
   for(int i:{11,12})f[n][i].p+=V(0,0,.01f*par.knee)*ramp(t,10.4,11.85);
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
 settings.mNumVelocitySteps=32;settings.mNumPositionSteps=14;settings.mBaumgarte=.32f;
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
   body(j+2,new CapsuleShape(j+2==7?.064f:leg?.071f:.050f,j+2==7?.039f:leg?.041f:.031f),leg?1.25:.72);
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
 // The hand can swivel around a point on the upper arm. Release it in the follow-through.
 auto grip=ball(bodies[4],bodies[22],V(0,.016,-.032),V(0,.104,0));
 auto gripLocal=f[0][22].q.Conjugated()*(f[0][4].p+f[0][4].q*V(0,.016,-.032)-f[0][22].p);
 gripLocal.SetY(.104f);V radial(gripLocal.GetX(),0,gripLocal.GetZ());radial=radial.NormalizedOr(V::sAxisZ())*.058f;
 grip->SetPoint2(EConstraintSpace::LocalToBodyCOM,radial+V(0,.104+.01f*par.gripOffset,0));
 sys.OptimizeBroadPhase();
 constexpr float dt=1.f/120;
 bool save=!output.empty();std::ofstream out,events;
 if(save){out.open(output+".txt");events.open(output+".csv");}
 float peak=0,matPeak=0,gripPeak=0,drift=0,flexPeak=0,meanDepth=0,angleLoss=0,maxStep=0,jerk=0,settle=0,kneeHeight=0,finish=0;
 int gripBroken=0;float forcePeak=0;
 int badHook=0,baseMiss=0,over=0,peakAt=0,hitA=0,hitB=0,release=0;
 V pivot0=V::sZero(),last[count],vel[count],finalHip=V::sZero();
 auto point=[](int idx,V local){return bodies[idx]->GetPosition()+bodies[idx]->GetRotation()*local;};
 PointConstraint* post=nullptr;
 for(int n=-100;n<samples+60;n++){
  int k=std::clamp(n,0,samples-1),prev=n>=samples?k:std::max(k-1,0);float t=k*dt;
  if(n==456){
    V point=f[k][7].p+f[k][7].q*V(0,.103,-.002);
    point.SetZ(0);
    post=ball(ground,bodies[7],point-ground->GetPosition(),V(0,.103,-.002));
  }
  if(n==882)post->SetEnabled(false);
  if(n==int(std::round(par.gripHold*120)))grip->SetEnabled(false);
  for(auto m:motors){
    V u=f[k][m.i].q*V::sAxisY(),v=f[k][m.i+1].q*V::sAxisY();
    m.h->SetTargetAngle(std::acos(std::clamp(u.Dot(v),-1.f,1.f)));
  }
  for(int i=0;i<count;i++){
    auto &now=f[k][i],&old=f[prev][i];auto b=bodies[i];
    float g=i>=14?30:37; if(i%14==0)g=39;
    if(i==13&&t<7.95)g=par.lift;
    g*=par.tracking;
    V v=(now.p-old.p)/dt;
    V accel=(now.p-b->GetPosition())*(g*g)+(v-b->GetLinearVelocity())*(par.damping*g);
    b->AddForce(cap(accel,105)*mass[i]);
    V w=delta(now.q,old.q)/dt;
    float freq=(i%14==0?51:par.twist);
    V desired=cap(w+delta(now.q,b->GetRotation())*freq,15);
    // Damped orientation drive. Jolt resolves motor, collision, and joint impulses afterward.
    b->SetAngularVelocity(b->GetAngularVelocity()*(1-par.response)+desired*par.response);
  }
  listener.depth=listener.ground=0;
  if(sys.Update(dt,par.substeps,&alloc,&jobs)!=EPhysicsUpdateError::None)std::abort();
  if(n<0)continue;
  if(par.breakForce>0 && grip->GetEnabled()){
    forcePeak=std::max(forcePeak,grip->GetTotalLambdaPosition().Length()*par.substeps/dt);
    if(forcePeak>par.breakForce){gripBroken=1;grip->SetEnabled(false);}
  }
  if(n>=samples){
    for(int j:{0,14})settle=std::max(settle,(bodies[j]->GetPosition()-last[j]).Length()*100);
    continue;
  }
  if(listener.depth>peak){peak=listener.depth;peakAt=n;hitA=listener.first;hitB=listener.second;}
  meanDepth+=listener.depth*listener.depth;
  matPeak=std::max(matPeak,listener.ground);
  bool hook=sys.WereBodiesInContact(bodies[13]->GetID(),bodies[19]->GetID());
  bool base=sys.WereBodiesInContact(bodies[7]->GetID(),ground->GetID());
  bool holding=grip->GetEnabled();
  float error=(point(4,grip->GetLocalSpacePoint1())-point(22,grip->GetLocalSpacePoint2())).Length()*100;
  if(n<=864&&!hook)++badHook;
  if(n<1080&&hook)release=n;
  if(n<=780)gripPeak=std::max(gripPeak,error);

  V toe=point(7,V(0,.103,-.002));
  if(n==576)pivot0=toe;
  if(n>=576&&n<=864){if(!base)++baseMiss;drift=std::max(drift,(toe-pivot0).Length()*100);}
  if(save)events<<int(hook)<<','<<int(base)<<','<<int(holding)<<','<<error<<','<<listener.depth;
  for(auto m:motors){
    float angle=m.h->GetCurrentAngle()*57.29578f;
    float limit=(m.i==2||m.i==8||m.i==16||m.i==22)?154.13f:152.41f;
    float excess=std::max({0.f,-angle,angle-limit});flexPeak=std::max(flexPeak,excess);
    if(excess>.25f){++over;angleLoss+=excess;}
    if(save) events<<','<<angle;
  }
  if(save)events<<'\n';
  for(int i=0;i<count;++i){
    V pos=bodies[i]->GetPosition();
    if(n>0){
     V d=pos-last[i];maxStep=std::max(maxStep,d.Length()*100);
     if(n>1)jerk+=(d-vel[i]).LengthSq();
     vel[i]=d;
    }
    last[i]=pos;
  }
  if(n==samples-1){
   V l=point(11,V(0,.215,0)),r=point(5,V(0,.215,0));
   kneeHeight=std::max(l.GetZ(),r.GetZ())*100;
   finish=100*std::min(l.GetX()-point(19,V(0,.215,0)).GetX(),point(25,V(0,.215,0)).GetX()-r.GetX());
  }
  if(!save)continue;
  for(auto b:bodies){
    auto p=b->GetPosition();auto q=b->GetRotation();
    out<<p.GetX()<<' '<<p.GetY()<<' '<<p.GetZ()<<' '<<q.GetX()<<' '<<q.GetY()<<' '<<q.GetZ()<<' '<<q.GetW()<<' ';
  }
  out<<sys.WereBodiesInContact(bodies[13]->GetID(),bodies[19]->GetID())<<' '<<sys.WereBodiesInContact(bodies[7]->GetID(),ground->GetID())<<'\n';
 }
 std::cout<<std::setprecision(8)<<peak<<' '<<sqrt(meanDepth/samples)<<' '<<matPeak<<' '<<badHook<<' '<<baseMiss<<' '<<drift<<' '<<gripPeak<<' '<<flexPeak<<' '<<over<<' '<<maxStep<<' '<<sqrt(jerk/(count*(samples-2)))*14400<<' '<<kneeHeight<<' '<<finish<<' '<<settle<<' '<<release/120.f<<' '<<peakAt/120.f<<' '<<hitA<<' '<<hitB<<' '<<angleLoss;
 if(par.breakForce>0)std::cout<<' '<<gripBroken<<' '<<forcePeak;
 std::cout<<'\n';
}
int main(int argc,char **argv){
 if(argc>2){
  std::ifstream p(argv[2]);if(!(p>>par.friction>>par.tracking>>par.damping>>par.bend>>par.twist>>par.lift>>par.response>>par.pivot>>par.reach>>par.arc>>par.knee>>par.gripOffset>>par.legLimit>>par.armLimit>>par.gripHold>>par.substeps))return 2;
  float strength=0;if(p>>strength)par.breakForce=strength;
 }
 RegisterDefaultAllocator();Factory::sInstance=new Factory();RegisterTypes();
 bake(argc>1&&std::string(argv[1])!="-"?argv[1]:"");
 UnregisterTypes();delete Factory::sInstance;Factory::sInstance=nullptr;return 0;
}

