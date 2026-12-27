const TAU=Math.PI*2

export function birdPaper(c,x,y,k,dir=1,t=0){
  const orbit=t*1.42,flap=Math.sin(t*18.2)
  c.save()
  c.translate(x+10*k*Math.sin(orbit),y+4.2*k*Math.sin(orbit*2),0)
  c.scale(k*dir,k)
  c.rotate(.035*Math.sin(orbit))

  function featherWing(angle,flip=1,alpha=1){
    c.save();c.globalAlpha=alpha;c.translate(-4,-5);c.rotate(angle);c.scale(1,flip)
    c.beginPath();c.moveTo(-5,4)
    c.bezierCurveTo(-4,-8,6,-27,17,-39)
    c.bezierCurveTo(20,-22,23,-13,17,-4)
    c.bezierCurveTo(10,2,1,5,-5,4);c.closePath()
    c.fillStyle='#145e6a';c.fill()
    c.strokeStyle='#103f50';c.lineWidth=1.05;c.stroke()
    const primaries=['#176e79','#287d87','#467b91','#665b8a','#80719c']
    for(let j=0;j<5;j++){
      const bx=-1+j*3.2,tipX=16-j*2.15,tipY=-38+j*3.25
      c.beginPath();c.moveTo(-4+j*1.05,2)
      c.quadraticCurveTo(bx-1,-14+j*.8,tipX-1.3,tipY+7)
      c.quadraticCurveTo(tipX+1.3,tipY+3,tipX,tipY)
      c.quadraticCurveTo(bx+4,-12+j*1.1,bx+4,1)
      c.closePath();c.fillStyle=primaries[j];c.fill()
      c.strokeStyle=j>2?'#4b4b76':'#0e5362';c.lineWidth=.65;c.stroke()
    }
    c.restore()
  }

  // The far wing shows through the shoulder, then the near wing flicks up and
  // down in a tight hover beat instead of spreading into a round insect fan.
  featherWing(-.74-.42*flap,-1,.82)
  featherWing(-.64+.48*flap,1,.98)

  // A long, clean forked tail anchors the profile in deep blue-green.
  c.beginPath();c.moveTo(-18,-1);c.quadraticCurveTo(-36,-1,-51,-12)
  c.quadraticCurveTo(-47,-3,-59,1);c.quadraticCurveTo(-44,5,-53,15)
  c.quadraticCurveTo(-34,8,-16,8);c.closePath()
  c.fillStyle='#075461';c.fill();c.strokeStyle='#103f50';c.lineWidth=1.1;c.stroke()
  c.beginPath();c.moveTo(-22,3);c.quadraticCurveTo(-37,4,-53,12)
  c.strokeStyle='#31818b';c.lineWidth=1.45;c.stroke()
  c.beginPath();c.moveTo(-22,3);c.quadraticCurveTo(-40,-1,-57,-9)
  c.strokeStyle='#46647f';c.lineWidth=1.05;c.stroke()

  // Slim body, emerald mantle and a softly lit cream underside.
  c.save();c.translate(-1,1);c.rotate(-.13)
  const body=c.createLinearGradient(0,-10,0,12)
  body.addColorStop(0,'#11665f');body.addColorStop(.43,'#188779');body.addColorStop(.7,'#d5d9c7');body.addColorStop(1,'#f4ebd4')
  c.beginPath();c.moveTo(-24,1);c.bezierCurveTo(-18,-8,-2,-12,14,-9)
  c.bezierCurveTo(24,-7,29,0,23,7);c.bezierCurveTo(11,13,-11,12,-22,6)
  c.closePath();c.fillStyle=body;c.fill();c.strokeStyle='#134b56';c.lineWidth=1.1;c.stroke()
  c.beginPath();c.moveTo(-17,6);c.bezierCurveTo(-6,10,10,9,19,4)
  c.bezierCurveTo(11,12,-8,13,-17,6);c.fillStyle='#f7efd9';c.fill()
  c.beginPath();c.moveTo(-12,-7);c.bezierCurveTo(-4,-12,9,-12,17,-8)
  c.strokeStyle='#31a18b';c.lineWidth=2;c.stroke()
  c.restore()

  // Ruby gorget, marine mask, small ivory mark and the fine curved bill.
  c.beginPath();c.moveTo(13,-9);c.bezierCurveTo(20,-10,25,-6,25,0)
  c.bezierCurveTo(23,3,21,5,18,6);c.bezierCurveTo(18,0,14,-3,10,-4)
  c.closePath();c.fillStyle='#bd3f5e';c.fill()
  c.beginPath();c.moveTo(15,-11);c.bezierCurveTo(24,-20,37,-17,40,-8)
  c.bezierCurveTo(35,-11,29,-9,24,-7);c.bezierCurveTo(20,-6,17,-7,15,-11)
  c.closePath();c.fillStyle='#0b4e60';c.fill()
  c.beginPath();c.moveTo(28,-13);c.bezierCurveTo(33,-16,40,-16,44,-12)
  c.strokeStyle='#1a7180';c.lineWidth=1.2;c.stroke()
  c.beginPath();c.ellipse(25,-11,2.2,1.65,-.18,0,TAU)
  c.fillStyle='#fff1d5';c.fill()
  c.beginPath();c.ellipse(25.65,-11,1.15,1.2,0,0,TAU)
  c.fillStyle='#102f3d';c.fill()
  c.beginPath();c.ellipse(18,-11.3,1.55,1.1,-.22,0,TAU)
  c.fillStyle='#fff1d5';c.fill()
  c.beginPath();c.moveTo(35,-12);c.bezierCurveTo(43,-13,54,-18,66,-19)
  c.quadraticCurveTo(59,-14,44,-10);c.quadraticCurveTo(39,-9,35,-12)
  c.fillStyle='#123b48';c.fill()
  c.beginPath();c.moveTo(40,-12);c.quadraticCurveTo(51,-15,62,-18)
  c.strokeStyle='#527681';c.lineWidth=.65;c.stroke()
  c.restore()
}
