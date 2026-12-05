\\ PARI/GP 2.15.4 or newer. gp -fq < ranghi_19.gp
require(ok,msg) = if(!ok,error(msg));
run() = {
  my(E=ellinit([0,1,1,-9,-15]), Et=ellinit([0,1,1,1,0]));
  my(g=x^3+4*x^2-144*x-944, B=bnfinit(g,1),
     D=[1,-7,-3,21], expect=[0,0,1,1], d, C, r, N);
  print("PARI/GP ",version());
  require(ellglobalred(E)[1]==19 && ellap(E,3)==-2 && ellap(Et,3)==-2
     && kronecker(-7,3)==-1 && kronecker(-7,19)==-1, "local conditions");
  require(bnfcertify(B)==1,"2-division field class group");
  for(i=1,#D,
    d=D[i];
    C=ellinit([0,4*d,0,-144*d^2,-944*d^3]);
    r=ellrank(C,4);
    require(r[1]==expect[i] && r[2]==expect[i], "twist rank");
    require(#ell2cover(C)==expect[i] && elltors(C)[1]%2, "2-Selmer dimension");
    print("d=",d," bounds=",r[1..2]," dim_Sel2=",#ell2cover(C)," points=",r[4]);
  );
  N=nfinit(x^3-3*x-5);
  require(N.disc==-567 && qfbclassno(-7)==1,"construction field");
  print("Reflection cubic discriminant ",N.disc);
  print("RANGHI_19_PASS");
};
run();
