\\ gp -fq < pic_37.gp
require(ok,msg) = if(!ok,error(msg));
run() = {
  my(c,g,b,one,n);
  require(qfbclassno(-427)==2,"Hilbert class number");
  for(k=0,4,
    c=3^k;
    n=if(k==0,1,4*3^(k-1));
    one=Qfb(1,1,(1+427*c^2)/4);
    b=qfbred(Qfb(7,7*c,17*c^2));
    g=qfbred(Qfb(113,5*c,c^2));
    require(qfbpow(b,2)==one && b!=one && qfbpow(g,n)==one,
        "ring-class generator order");
    if(k>0, require(qfbpow(g,n/2)!=one,"tame order"));
    if(k>1, require(qfbpow(g,n/3)!=one,"wild order"));
    require(qfbclassno(-427*c^2)==2*n,"class count");
    require(#Set(concat(vector(n,j,qfbpow(g,j-1)),
      vector(n,j,qfbcomp(b,qfbpow(g,j-1)))))==2*n, "all classes generated");
    print("depth ",k," |H|=",2*n," g=",g," b=",b)
  );
  require([kronecker(-7,17),kronecker(-3,7),kronecker(-7,113),kronecker(-3,113)]==[-1,1,1,-1],
    "genus evaluations");
  print("PIC_37_PASS");
};
run();
