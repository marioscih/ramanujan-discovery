\\ PARI/GP 2.15.4 or newer. From this directory:
\\ gp -fq -s 256000000 -D parisizemax=3000000000 < ranghi_37.gp
require(ok, msg) = if(!ok, error(msg));
version_line() = print("PARI/GP ", version());
curve(d, nf=0) = ellinit([-16*d^2, 16*d^3], nf);
pa = y^3 + 15*y + 68;
pb = x^3 - 4*x + 2;
pq = x^9-3*x^8+39*x^7+119*x^6+234*x^5+6168*x^4+8144*x^3+56124*x^2+242868*x+149276;

q_ranks() = {
  my(D=[1,-427,-7,61,-3,1281,21,-183], expected=[1,1,0,2,0,2,1,1]);
  my(B=bnfinit(pb,1), E, r, cov, d);
  require(bnfcertify(B)==1 && B.no==1 && B.disc==148, "2-division field");
  for(j=1,#D,
    d=D[j];
    E=curve(d);
    r=ellrank(E,4);
    cov=ell2cover(E);
    require(r[1]==expected[j] && r[2]==expected[j]
      && #cov==expected[j] && elltors(E)[1]%2==1, "rational descent");
    print("Q d=",d," bounds=",r[1..2]," dim_Sel2=",#cov);
  );
};

points_over_L(d, a, L) = {
  my(P, Row, A, E=curve(d,L));
  if(d==1,
    P=[[0,-4],
       [(-13*a^2+21*a+148)/150,(73*a^2+34*a+1092)/375],
       [(43219029515992*a^2-168692133088952*a+298947165852968)/155974546506529,
        (274047172705658253112*a^2-3392416452221156765360*a+21665654248723643695340)/1947962523905471030833]];
    Row=[[17,0,6],[17,6,6],[19,12,7]],
    P=[[-335/9,-16183/27],
       [-5*a^2-68*a-143,-159*a^2+912*a+3735],
       [(3876099374495808503*a^2+20223371089452973*a+38821571544551763326)/304223539295355842,
        (-584207709419583620896773057*a^2-3048076986531947516652987*a-195671115081192546957005072077)/59325885377086603002149969]];
    Row=[[13,12,4],[17,0,7],[19,12,14]]
  );
  for(i=1,3,require(ellisoncurve(E,P[i]), "cubic point"));
  A=matrix(3,3);
  for(i=1,3,
    my(q=Row[i][1], ar=Row[i][2], r=Row[i][3]);
    require(37*d%q!=0 && subst(pa,y,ar)%q==0
        && (3*ar^2+15)%q!=0, "degree-one place");
    require((r^3-16*d^2*r+16*d^3)%q==0 && (3*r^2-16*d^2)%q!=0,
        "simple root of 2-division polynomial");
    for(j=1,3,
      my(u=subst(lift(P[j][1]),y,ar)-r,
         vv=subst(lift(P[j][2]),y,ar));
      require(denominator(u)%q!=0 && denominator(vv)%q!=0 && numerator(u)%q!=0,
          "good evaluation of Kummer class");
      A[i,j]=(1-kronecker(numerator(u)*denominator(u),q))/2;
    );
  );
  require(matrank(Mod(A,2))==3,"lower bound over cubic");
  print("L d=",d," Kummer=",A," lower=3");
};

finite_row(d, base, field, s_places, units, aJ, bJ, p, f, is_point, value) = {
  my(V=select(v->v.f==f,idealprimedec(base,p)), v, u, W, x, t);
  require(#V==1,"unique local place");
  v=V[1];
  u=subst(nfbasistoalg(base,v[2]).pol,y,aJ);
  W=select(w->w.p==p && nfeltval(field,u,w)>0,s_places);
  require(#W>0 && sum(i=1,#W,W[i].e*W[i].f)==3*v.e*v.f,
    "full degree of local algebra");
  x=Mod(value,pa);
  t=subst(lift(x),y,aJ);
  if(is_point,
    my(rhs=x^3-16*d^2*x+16*d^3);
    require(rhs!=0 && nfislocalpower(base,v,rhs,2),"local point check");
    t-=2*d*bJ
  );
  return(vector(#units,j,(1-prod(i=1,#W,nfhilbert(field,units[j],t,W[i])))/2));
};

selmer_upper(d, base, field, s_places, units, aJ, bJ) = {
  my(signs=apply(z->nfeltsign(field,z),units), bsign=nfeltsign(field,bJ));
  my(low=select(i->bsign[i]==-1,[1,2,3]), rows, terms, r);
  require(#low==1,"negative real root of pb");
  rows=[vector(#units,j,(1-signs[j][low[1]])/2),
        vector(#units,j,(1-prod(i=1,3,signs[j][i]))/2)];
  terms=[[2,1,0,y+1],[2,1,0,3],[2,1,0,-2],
         [2,1,1,if(d==1,4*y^2+1,21*y+21)],
         [2,2,0,y+1],[2,2,0,1-y^2],[2,2,0,3],[2,2,0,1-2*y],
         [2,2,1,d*(4*y^2+1)],[3,1,0,y+1]];
  for(i=1,#terms,
    rows=concat(rows,[finite_row(d,base,field,s_places,units,aJ,bJ,
      terms[i][1],terms[i][2],terms[i][3],terms[i][4])]));
  r=matrank(Mod(Mat(rows~),2));
  require(#units==15 && #rows==12 && r==12,"upper bound over cubic");
  print("L d=",d," necessary Hilbert/sign rows=",rows);
  print("L d=",d," dimension=",#units," row rank=",r," upper=",#units-r);
};

cubic_ranks() = {
  my(B=bnfinit(pa,1), J=bnfinit(pq,1), a, b, S, U, R, ex, c);
  require(bnfcertify(B)==1 && bnfcertify(J)==1,"class groups certified");
  require(B.no==1 && B.disc==-34587 && B.sign==[1,1], "reflection field");
  require(J.cyc==[6] && J.disc==-134129352447235325376 && J.sign==[3,3], "degree nine field");
  require(polisirreducible(pb) && polsturm(pb)==3,"no 2-torsion over L");
  a=Mod(nfisincl(subst(pa,y,x),pq,1),pq);
  b=Mod(nfisincl(pb,pq,1),pq);
  require(a^3+15*a+68==0 && b^3-4*b+2==0,"verify the field embeddings");
  S=concat(vector(4,i,idealprimedec(J,[2,3,7,37][i])));
  require(#S==9,"set S");
  ex=vector(#S,i,
    my(rel=bnfisprincipal(J,S[i],1), e=rel[1][1]);
    require(idealhnf(J,S[i])==idealhnf(J,idealmul(J,rel[2],idealpow(J,J.gen[1],e))),
        "S-prime ideal equality");
    e);
  require(gcd(concat(ex,6))==1,"localized class group");
  print("L class number=",B.no," disc=",B.disc," J class group=",J.cyc,
      " J disc=",J.disc," S-prime exponents=",ex);
  R=bnfunits(J,S)[1];
  U=vector(#R,j,nfbasistoalg(J,nffactorback(J,R[j][,1],lift(Mod(R[j][,2],2)))));
  for(i=1,2,
    c=[1,21][i];
    points_over_L(c,Mod(y,pa),B);
    selmer_upper(c,B,J,S,U,a,b)
  );
};

run() = {
  version_line();
  q_ranks();
  cubic_ranks();
  my(E=ellinit([0,0,1,-1,0]), a2=ellap(E,2), a3=ellap(E,3), a11=ellap(E,11));
  require(ellglobalred(E)[1]==37 && a3==-3 && kronecker(-427,37)==-1 && kronecker(-427,3)==-1,
    "toric hypotheses for 37a1");
  require(kronecker(-427,2)==-1 && kronecker(-427,11)==-1
     && (3^2-a2^2)==5 && (12^2-a11^2)==119, "torsion bound");
  print("Torsion reduction orders 5,119; rank increments 4,4,8");
  print("RANGHI_37_PASS");
};
run();
