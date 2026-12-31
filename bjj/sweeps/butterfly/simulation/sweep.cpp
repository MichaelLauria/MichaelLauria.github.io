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
void bake(){
 std::ifstream in("targets.txt");
 for(auto &frame:f)for(auto &pose:frame){
  float x,y,z,a,b,c,d; if(!(in>>x>>y>>z>>a>>b>>c>>d))std::abort();
  pose={V(x,y,z),Q(a,b,c,d).Normalized()};
 }
 TempAllocatorImpl alloc(24*1024*1024);
 JobSystemSingleThreaded jobs(1024);
 ObjectLayerPairFilterTable filter(3);
 filter.EnableCollision(0,1);filter.EnableCollision(0,2);filter.EnableCollision(1,2);
 BroadPhaseLayerInterfaceTable bp(3,3);
 for(int i=0;i<3;i++)bp.MapObjectToBroadPhaseLayer(i,BroadPhaseLayer(i));
 ObjectVsBroadPhaseLayerFilterTable test(bp,3,filter,3);
 PhysicsSystem sys;sys.Init(256,0,4096,2048,bp,test,filter);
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
  c.mMassPropertiesOverride.mMass=mass[i]=m;c.mFriction=.75f;c.mAllowSleeping=false;c.mRestitution=0;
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
   s.mPoint1=V(0,u,0);s.mPoint2=V(0,-v,0);s.mLimitsMin=0;s.mLimitsMax=leg?2.66f:2.69f;
   s.mMotorSettings=MotorSettings(7,.95f);s.mMotorSettings.SetTorqueLimit(leg?120:58);
   auto h=static_cast<HingeConstraint*>(s.Create(*bodies[j],*bodies[j+1]));
   h->SetMotorState(EMotorState::Position);sys.AddConstraint(h);motors.push_back({h,j});
   ball(bodies[j+1],bodies[j+2],V(0,v,0),V(0,leg?-.064:-.07,leg?.0215:.0095));
  }
 }
 // The hand can swivel around a point on the upper arm. Release it in the follow-through.
 auto grip=ball(bodies[4],bodies[22],V(0,.016,-.032),V(0,.104,0));
 auto gripLocal=f[0][22].q.Conjugated()*(f[0][4].p+f[0][4].q*V(0,.016,-.032)-f[0][22].p);
 gripLocal.SetY(.104f);V radial(gripLocal.GetX(),0,gripLocal.GetZ());radial=radial.NormalizedOr(V::sAxisZ())*.058f;
 grip->SetPoint2(EConstraintSpace::LocalToBodyCOM,radial+V(0,.104,0));
 sys.OptimizeBroadPhase();
 constexpr float dt=1.f/120;
 std::ofstream out("result.txt");
 PointConstraint* post=nullptr;
 for(int n=-100;n<samples;n++){
  int k=std::max(n,0),prev=std::max(k-1,0);float t=k*dt;
  if(n==456){
    V point=f[k][7].p+f[k][7].q*V(0,.103,-.002);
    point.SetZ(0);
    post=ball(ground,bodies[7],point-ground->GetPosition(),V(0,.103,-.002));
  }
  if(n==882)post->SetEnabled(false);
  if(n==789)grip->SetEnabled(false);
  for(auto m:motors){
    V u=f[k][m.i].q*V::sAxisY(),v=f[k][m.i+1].q*V::sAxisY();
    m.h->SetTargetAngle(std::acos(std::clamp(u.Dot(v),-1.f,1.f)));
  }
  for(int i=0;i<count;i++){
    auto &now=f[k][i],&old=f[prev][i];auto b=bodies[i];
    float g=i>=14?30:37; if(i%14==0)g=39;
    if(i==13&&t<7.95)g=54;
    V v=(now.p-old.p)/dt;
    V accel=(now.p-b->GetPosition())*(g*g)+(v-b->GetLinearVelocity())*(1.63f*g);
    b->AddForce(cap(accel,105)*mass[i]);
    V w=delta(now.q,old.q)/dt;
    float freq=(i%14==0?51:36);
    V desired=cap(w+delta(now.q,b->GetRotation())*freq,15);
    // Damped orientation drive. Jolt resolves motor, collision, and joint impulses afterward.
    b->SetAngularVelocity(b->GetAngularVelocity()*.52f+desired*.48f);
  }
  if(sys.Update(dt,1,&alloc,&jobs)!=EPhysicsUpdateError::None)std::abort();
  if(n<0)continue;
  for(auto b:bodies){
    auto p=b->GetPosition();auto q=b->GetRotation();
    out<<p.GetX()<<' '<<p.GetY()<<' '<<p.GetZ()<<' '<<q.GetX()<<' '<<q.GetY()<<' '<<q.GetZ()<<' '<<q.GetW()<<' ';
  }
  out<<sys.WereBodiesInContact(bodies[13]->GetID(),bodies[19]->GetID())<<' '<<sys.WereBodiesInContact(bodies[7]->GetID(),ground->GetID())<<'\n';
 }
}
int main(){
 RegisterDefaultAllocator();Factory::sInstance=new Factory();RegisterTypes();
 bake();
 UnregisterTypes();delete Factory::sInstance;Factory::sInstance=nullptr;return 0;
}

