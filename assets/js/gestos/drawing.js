const CONNECTIONS = [
 [0,1],[1,2],[2,3],[3,4],
 [0,5],[5,6],[6,7],[7,8],
 [5,9],[9,10],[10,11],[11,12],
 [9,13],[13,14],[14,15],[15,16],
 [13,17],[17,18],[18,19],[19,20],[0,17]
];
export function drawHands(ctx, canvas, results, mirrored = true) {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const hands = results?.landmarks ?? [];
  hands.forEach((landmarks, index) => {
    const color = index === 0 ? "#7ee0bb" : "#83b9ff";
    const xy = landmarks.map(p => ({x:(mirrored?1-p.x:p.x)*canvas.width,y:p.y*canvas.height}));
    ctx.lineWidth = Math.max(2, canvas.width/480*2);
    ctx.strokeStyle = color; ctx.lineCap="round";
    for(const [a,b] of CONNECTIONS){ctx.beginPath();ctx.moveTo(xy[a].x,xy[a].y);ctx.lineTo(xy[b].x,xy[b].y);ctx.stroke();}
    xy.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,i===0?5:3.2,0,Math.PI*2);ctx.fillStyle=i===0?"#ffffff":color;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();});
  });
}
export function resizeCanvasToVideo(canvas, video) {
  if (!video.videoWidth || !video.videoHeight) return false;
  if(canvas.width!==video.videoWidth||canvas.height!==video.videoHeight){
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  }
  return true;
}
