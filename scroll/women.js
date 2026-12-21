/* Mangalore • two painted profiles. Registration points in the original 1672×941 folio. */
(function(){
'use strict';
const {sin:S,cos:C,abs:A,PI,min,max}=Math,T=2*PI;
const key='#3a1412',hair='#190d10',skin='#dc6524',shadow='#a73c19',light='#ff9341',
 gold='#ffb11c',glow='#ffe288',cream='#fff0c6',red='#c42814',wine='#851a18',saffron='#ffac12',
 lapis='#173975',navy='#10224a',blue='#2a5390',green='#11603b',leaf='#218150',dark='#073529';
let c;
const paths=new Map();
function p(d,f,b=key,w=.98){
 let path=paths.get(d);
 if(!path){path=new Path2D(d);paths.set(d,path)}
 if(f){c.fillStyle=f;c.fill(path)}
 if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(path)}
}
function line(d,t,w=.86){p(d,null,t,w)}
function fill(d,t){p(d,t,null)}
function dot(x,y,r,t,h=r,a=0){
 c.beginPath();c.ellipse(x,y,r,h,a,0,T);c.fillStyle=t;c.fill()
}
function pivot(x,y,a){c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
function bud(x,y,r,i){
 for(let j=0;j<5;j++){
  const a=j*T/5+i;
  dot(x+r*.61*C(a),y+r*.61*S(a),r*.66,j===0?'#ffd58b':cream,r*.56,a)
 }
 dot(x,y,r*.32,'#cd7027')
}
function jasmine(coords,t){
 for(let i=0;i<coords.length;i++){
  const [x,y,r]=coords[i];bud(x,y+S(t*2+i*.6)*.26,r,.453*i)
 }
}
function blink(t){return min(1,A(((t+.23*S(t*.76))%4.67)-1.92)*10)}
function profileEye(x,y,s,t){
 c.save();c.translate(x,y);c.scale(s,A(s));
 fill('M-4.8 -2 Q-.9 -5.7 2.88 -2.8 Q2 -3.1 .21 -2.94 L-3.3 -1.68Z',hair);
 c.scale(1,.04+.96*blink(t));
 p('M-4 -.7 Q-.31 -2.57 2.53 -.46 Q1.39 1.93 -1.57 .86Z',cream,hair,.54);
 dot(.68,-.18,1.13,hair,1.41);dot(1,-.71,.29,cream);
 fill('M-5.9 -1.94 C-3.2 -.91 -.8 -3.57 2.84 -.21 Q-.26 -1.69 -3 .1Z',hair);
 c.restore()
}
function start(ctx,x,y){
 c=ctx;c.save();c.translate(-x,-y);c.lineCap='round';c.lineJoin='round'
}
function waterHead(t,q,w){
 pivot(347,378,-.041+.034*S(t*1.18)+w*.029*C(q-.2));
 p('M339 387 Q344 382 342 375 L337 360 Q334 349 349 349 Q357 349 359.5 355.6 L360.6 360 364 363.7 Q364.4 364.8 361 365 L361 366.5 362.3 367.6 360.8 369.2 Q362.9 375 356.7 374.8 L351.7 374 Q350.6 381 355.8 384 L348 388Z',skin);
 fill('M351 374 L356 374.4 Q352.3 375.3 352.2 380L349.8 378.8Z',shadow);
 line('M356.6 367 Q358.3 368 362.1 367.7 M359.2 369.1 L361 369',wine,.94);
 line('M358.4 364.4 Q359.7 365.4 360.8 364.6',key,.55);
 profileEye(356.75,360.36,.78,t);
 dot(358.87,356.99,.71,red);
 p('M339 375 Q322 372 324 363 Q324 358 332 356 Q335 347 347 347 C355 346 359 350 359.3 352.9 Q352 356 348 364 L345 368 342.8 375Z',hair,hair);
 line('M338 358 Q347 350 355 351 M337 354 Q344 348 351 349 M333 363 Q332 369 338 372','#4a211c',.7);
 p('M348.5 364 C344 357.7 341.2 364.7 346.3 368.9 Q348.5 369.7 348.6 367.6',skin,key,.7);
 line('M346 366.4 Q343.9 361.7 347.2 364.5',shadow,.82);
 pivot(346.8,368,.13*w*S(q-.38)+.052*S(2*t));
 dot(346.8,368.1,1.21,gold);
 p('M346.8 368 Q347.9 371.1 349.2 371.8 Q346.9 373.5 344.5 371.8Z',gold,shadow,.56);
 dot(347,372.54,.71,glow);c.restore();
 jasmine([[331,354,2.1],[328,355,1.73],[325,359,2],[330,359,1.9],[323,362,2.22],[327,363,2.4],[331,363,2.13],[321,366,1.85],[325,367,2.25],[330,367,2.18],[323,371,2.22],[328,371,2.46],[332,370,2.3],[327,375,2.07],[332,374,2.2],[335,377,1.95]],t);
 c.restore()
}
// Feet move exactly 65 px backwards during the planted half of each cycle.
function leg(q,w,far){
 const u=(q%T)/PI,v=u>1?u-1:0,f=u<=1?u:1-v+.205*S(T*v),
       lift=w*S(PI*v),x=342+(far?-10:10)*(1-w)+w*(32.5-65*f),
       a=w*(.51*max(0,5*f-4)-.2*max(0,1-6*f))+.42*lift,
       y=534-15*lift-max(0,13*S(a),-5*S(a));
 c.save();c.translate(x,y);
 c.beginPath();const knee=(342-x)*.51;
 c.moveTo(knee-6,-37);c.bezierCurveTo(knee-6,-22,-6,-11,-4.65,0);c.lineTo(4.96,0);c.quadraticCurveTo(4.3,-9,knee+6,-37);
 c.closePath();c.fillStyle=far?shadow:skin;c.fill();c.strokeStyle=key;c.lineWidth=1;c.stroke();
 dot(0,-1,4.66,far?shadow:skin,2);
 c.rotate(a);
 p('M-4.6 -5 Q-5 2 -4.5 5 Q-3.5 7 1.5 5.6 Q6.5 5.1 13.6 5.3 Q20.3 4.7 20 1 Q20 -.5 17.4 .2 C11 1 7 -1 4.9 -5',far?shadow:skin);
 line('M13.8 4.9 Q15.4 4 14.9 3 M17 4 Q18.4 2.7 17 2.1 M.2 1 Q1 2 2 .6',key,.55);
 c.restore()
}
function skirt(spread,lift){
 c.save();c.translate(342,429);c.scale(.76+.24*spread,1-lift*.049);c.translate(-342,-429);
 p('M328 422 Q319 434 319 454 Q319 477 300 518 C333 534 365 523 387 520 L378 494 Q367 449 352 422Z',wine);
 fill('M350 440 Q351 477 313 519 C347 534 355 499 383 518 L376 493Z','#ab2015');
 line('M306 514 Q335 537 385 517',key,1.26);
 p('M332 421 Q317 437 318 449 Q319 479 301 511 L324 524 Q351 505 378 495 Q366 451 352 424Z',saffron);
 fill('M351 444 Q338 473 309 497 L316 477 Q339 465 351 444 M360 457 Q345 497 314 516 L324 523 Q349 495 360 457','#ec7310');
 p('M318 477 Q347 455 355 429 L359 438 Q342 467 316 483Z',red,shadow,.72);
 line('M317 477 Q339 462 354 434 M303 509 L324 521 Q352 503 377 493',glow,1.07);
 line('M334 425 Q347 425 354 432 M317 460 Q347 441 349 426 M322 488 Q349 460 357 441 M308 514 Q339 496 354 472 M341 514 Q355 496 362 462',shadow,1.05);
 line('M332 512 Q352 493 355 480 M315 480 Q338 470 356 435',key,.83);
 line('M310 496 Q322 490 338 475 M344 503 Q357 488 362 472',gold,1.6);
 c.restore()
}
function water(ctx,t=0,phase=0,walk=0){
 start(ctx,342,540);
 const w=max(0,min(1,walk)),q=(phase%T+T)%T,step=w*C(q),
       bob=1.9*w*C(2*q-.49)+.62*S(2.1*t),sway=.017*S(t)+.024*w*S(q);
 leg((q+PI)%T,w,true);leg(q,w,false);
 c.save();c.translate(0,bob);
 skirt(.13+.87*A(step),w*S(q)**2);
 pivot(341,423,sway);
 // Rear arm swings from the shoulder, with a softer bend from the elbow.
 pivot(327,399,-.34+.36*step+.045*S(1.88*t));
 p('M325 394 Q319 401 311 419 Q306 423 305 429 L300 446 Q296 451 293 456 Q291 461 295 464 L297 464 297 461 296 460 299 455 Q300 455 300 458 L303 459 Q306 455 304 450 L306 445 Q314 435 316 428 L332 406Z',skin);
 fill('M326 405 Q322 414 313 427 L304 445 Q315 435 317 427 L329 409Z',shadow);
 line('M300 446 L306 449',key,4);
 line('M299.8 445.9 L306.4 448.7',gold,2.73);
 line('M299 445.3 L306 448',glow,.87);
 p('M329 390 Q321 393 318 404 L327 411 335 401Z',red);
 line('M318 404 L327 411',gold,2.35);
 c.restore();
 p('M334 387 Q348 380 359 384 Q364 385 367 392 L363 409 Q354 414 352 426 L330 426 Q331 416 325 410 Q319 403 324 395Z',red);
 fill('M337 386 Q326 394 327 404 L330 411 Q345 390 356 384Z',skin);
 waterHead(t,q,w);
 line('M337 386 Q344 395 350 394',gold,1.48);
 p('M327 415 Q341 397 355 383 L364 384 Q357 391 354 403 Q348 421 329 431 L331 425Z',saffron);
 fill('M330 419 Q344 398 360 384 L353 401 Q348 415 330 425Z','#ee7b0d');
 line('M330 422 Q345 397 361 384 M330 427 Q345 419 352 406',red,1.06);
 line('M328 417 Q341 398 355 384 M333 425 Q345 418 353 402',gold,1.07);
 line('M329 431 Q350 428 353 421 M332 434 Q348 430 354 423',shadow,.89);
 // Shoulder and crook behind the vessel.
 p('M364 386 Q376 393 383 395 Q396 402 401 411 L397 427 386 433 381 422 389 414 377 404 360 399Z',skin);
 p('M362 385 Q372 391 378 392 L373 401 360 398Z',red,wine,.76);
 line('M378 392 L373 401',gold,1.83);
 pivot(374,418,.044*S(q-.5)*w+.021*S(2*t));
 p('M365 402 Q367 409 359 410 Q349 415 354 429 Q358 440 374 439 Q391 439 393 425 Q395 412 385 410 Q381 409 382 402Z','#994512');
 fill('M356 418 Q358 411 375 411 Q398 412 388 425 Q380 435 356 428 Q353 424 356 418Z','#f8940d');
 fill('M356 418 Q362 408 387 414 Q363 415 356 421Z','#ffc329');
 line('M360 410 Q374 413 387 410 M363 408 Q372 410 383 408',key,1.59);
 line('M365 406 Q372 408 382 406',gold,1.64);
 p('M363 400 Q371 398 384 400 L384 404 Q372 406 363 404Z',gold);
 line('M366 401 Q375 402 382 401',key,1.15);
 dot(362,417,2.29,glow,3,.66);dot(368,417,1.21,cream,1.7,.7);
 fill('M393 420 L399.8 413 L396.3 426 392 433 Q388 431 393 420Z',skin);
 p('M394 422 Q391 428 388 428 Q382 430 381 435 Q380 440 384 439 L387 438 395 431 397 425',skin);
 line('M392 423 L398 426',key,4.61);line('M392 423 L398 426',gold,2.56);
 line('M381.5 437 Q383 434 386 434 M383.5 438 L387 435',shadow,.68);
 c.restore();c.restore();c.restore();c.restore()
}
function sellerHead(t,lift){
 pivot(1461,372,-.034+.071*lift+.039*S(t*.73));
 p('M1453 380 Q1456 375 1455 369 Q1444 372 1444 367 L1445 363 Q1442 362 1444 359 Q1442 358 1444 357 Q1438 356 1441 353 L1444 347 Q1443 332 1459 329 Q1481 326 1480 349 Q1467 360 1474 374 L1481 378 Q1467 394 1456 390Z',skin);
 fill('M1453 369 Q1461 368 1464 365 L1455 374Z',shadow);
 line('M1444 359 Q1447 359 1449 358 M1444 361 Q1446 362 1448 360',wine,.94);
 line('M1442 355 Q1443 356 1445.2 354.5',key,.73);
 profileEye(1449.65,348.6,-1.11,t+1.47);
 dot(1445.89,343.26,.92,red);
 p('M1444 335.5 C1448 318 1487 319 1484 342 C1497 346 1493 365 1476 365 L1468 361 1464 350 Q1457 345 1444 335.5Z',hair,hair);
 line('M1447 334 Q1464 338 1476 353 M1451 331 Q1471 332 1478 347 M1458 327 Q1476 328 1482 343 M1479 359 Q1490 360 1489 349','#47201c',.77);
 p('M1464 353 Q1466 345 1470 349 Q1474 353 1468 358 L1466 358',skin,key,.86);
 line('M1467 354 Q1469 348 1469 353',shadow,1.06);
 pivot(1467.2,356.4,.088*S(t*2.3));
 dot(1467.3,356.3,1.66,gold);
 dot(1467.3,360,2.64,gold,4.16);dot(1467.3,359.88,1.24,wine,2.17);dot(1467.3,364.5,.83,glow);
 c.restore();
 jasmine([[1483,344,1.7],[1486,346,1.87],[1481,348,2.1],[1485,350,2.31],[1488,350,1.53],[1479,352,1.94],[1483,354,2.3],[1487,354,2.04],[1479,356,1.8],[1483,358,2.29],[1487,358,1.74],[1480,360,2.09],[1483,362,1.95],[1481,364,1.88]],t);
 c.restore()
}
function flower(x,y,a,scale){
 c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
 for(let i=0;i<8;i++){
  c.rotate(PI/4);
  fill('M0 -2 C-1 -3 -2.9 -8.2 0 -11.5 Q3.2 -9 0 -2Z',i%2?gold:'#ffc530');
  dot(0,-8.8,.58,glow,1.2)
 }
 dot(0,0,2.7,'#dc7015');dot(0,0,1.56,glow);
 c.restore()
}
// Indigo cloth. Both selvages and the printed rosettes follow the same sagging span.
function shawl(x0,y0,x1,y1,t,lift){
 const sag=18+5*S(t*1.26)+lift*4,flutter=3.2*S(t*1.8);
 const xy=(u,v)=>[
   x0+(x1-x0)*u-v*(25*(1-u)+2*u-flutter)+S(u*PI)*S(v*PI)*flutter,
   y0+(y1-y0)*u+sag*S(u*PI)*(1-.43*v)+v*(88-5*u+1.18*S(u*9))];
 function stripe(a,b,u0,u1,f){
  c.beginPath();
  for(let j=0;j<=28;j++)c.lineTo(...xy(u0+(u1-u0)*j/28,a));
  for(let j=28;j>=0;j--)c.lineTo(...xy(u0+(u1-u0)*j/28,b));
  c.closePath();c.fillStyle=f;c.fill()
 }
 stripe(-.013,1.03,-.007,1.007,key);
 stripe(0,1,0,1,lapis);
 stripe(.04,.126,.04,.96,navy);
 stripe(.142,.158,.13,.94,blue);
 for(const [u,v,d] of [[0,.2,.75],[.03,.1,.86],[1,.81,.52],[.96,.76,.72]]){
  c.beginPath();c.moveTo(...xy(u,.055));c.quadraticCurveTo(...xy(u,.53),...xy(v,d));c.quadraticCurveTo(...xy((u+v)*.5,.37),...xy(u,.055));c.fillStyle='#102858';c.fill()
 }
 stripe(0,.027,0,1,gold);stripe(.034,.048,0,1,gold);
 stripe(0,1,0,.023,gold);stripe(0,1,.974,1,gold);
 stripe(.892,.924,0,1,gold);stripe(.93,.952,0,1,navy);stripe(.956,1,0,1,gold);
 for(let i=0;i<5;i++){
  const u=.105+i*.198;
  flower(...xy(u,.69),.22+(1-u*2)*.31,.98);
  for(let j=0;j<2;j++)dot(...xy(u+j*.071,.16),.88,gold)
 }
 c.lineWidth=.99;c.strokeStyle=gold;c.beginPath();
 for(let i=0;i<=47;i++){
  const u=i/47; c.moveTo(...xy(u,1));c.lineTo(...xy(u-.008,1.036+.014*C(2*i)))
 }
 c.stroke()
}
function seller(ctx,t=0){
 start(ctx,1444,605);
 const lift=(1-C(t*1.21))*.5,sway=S(t*.93)*1.36,breath=.81*S(t*1.79);
 p('M1426 575 L1449 579 1444 601 Q1435 604 1418 604 Q1411 603 1417 598 L1427 594Z M1470 574 L1492 574 1495 601 Q1492 605 1463 604 Q1455 603 1462 599 L1474 595Z',skin);
 line('M1426 592 L1443 594 M1473 593 L1493 591',gold,2.77);
 p('M1433 445 Q1421 472 1420 503 Q1418 536 1401 586 Q1446 598 1506 585 Q1498 539 1498 496 Q1497 466 1486 441Z',green);
 fill('M1478 476 L1501 583 L1481 587 1471 481 M1456 470 Q1436 555 1419 585 Q1454 553 1456 470',dark);
 line('M1417.71 534 Q1467 489 1478 452 M1451 580 L1463 481 M1481 576 L1471 487',dark,2.46);
 line('M1415.83 536 Q1465 491 1477 462 M1405 579 Q1442 590 1505 579 M1403 584 Q1443 596 1505 584',gold,2.13);
 c.save();c.translate(sway,breath);pivot(1455,449,.014*S(t*1.07));
 p('M1434 381 Q1446 377 1453 376 L1474 373 Q1501 383 1509 397 L1492 418 1487 451 Q1464 461 1431 450 Q1432 430 1423 416 L1409 401 Q1418 388 1434 381Z',red);
 p('M1431 381 Q1442 375 1454 375 Q1472 389 1475 418 L1433 445 Q1429 416 1425 393Z',green);
 fill('M1432 384 Q1436 404 1447 416 L1431 423 1427 389Z',leaf);
 line('M1441 376 Q1463 401 1471 418 M1415 396 L1427 409',gold,2.46);
 line('M1437 378 Q1442 397 1452 408 M1431 382 Q1429 394 1436 404',dark,1.55);
 sellerHead(t,lift);
 line('M1444 378 Q1442 390 1454 393 Q1470 393 1478 376',gold,1.71);
 line('M1449 378 Q1457 388 1467 407',gold,2.64);
 c.restore();c.restore();
 const x=1377+sway+3*lift,y=389+breath-9*lift,X=1499+sway-4*lift,Y=398+breath-15*lift;
 // Bent forearms, sketched from the elbow to each moving wrist.
 c.beginPath();c.moveTo(1413+sway,395);c.quadraticCurveTo(1407,396,x+3,y-1);c.lineTo(x+1,y+10);
 c.quadraticCurveTo(1408,423,1428+sway,412);c.closePath();
 c.fillStyle=skin;c.strokeStyle=key;c.lineWidth=1.06;c.fill();c.stroke();
 c.beginPath();c.moveTo(1492+sway,409);c.bezierCurveTo(1495,430,1514,442,1522,430-lift*6);
 c.quadraticCurveTo(1528,417-lift*7,X+7,Y-3);c.lineTo(X-5,Y+4);c.lineTo(1504,412-lift*6);
 c.lineTo(1502+sway,402);c.closePath();c.fill();c.stroke();
 c.save();c.translate(X,Y);
 line('M6 15 Q16 17 17 11',key,4.1);
 line('M6 15 Q16 17 17 11',gold,2.85);
 line('M9 14 Q14 15 16 10',glow,1.02);c.restore();
 shawl(x,y,X,Y,t,lift);
 c.save();c.translate(x,y);
 p('M-4 12 Q-10 9 -7 3 L-4 -2 Q-2 -6 2 -4 L9 1 Q11 4 7 4 L3 2 8 6 Q8 9 5 8 L-1 4 -1 8Z',skin,key,.85);
 line('M-3 1 L1 4 M-1 -1 L4 3 M1 -3 L6 1',shadow,1);
 c.restore();
 c.save();c.translate(X,Y);
 p('M6 -2 Q3 -9 -3 -6 L-10 -4 Q-13 -2 -11 5 L-8 3 -6 1 -4 5 Q-1 8 3 5 L6 10 13 8',skin,key,.83);
 line('M-6 2 L-4 -1 M-3 5 L-1 .5 M0 6 L2 1 M3 4 L4 1',shadow,.94);
 c.restore();c.restore()
}
window.peopleArt={water,seller};
})();
