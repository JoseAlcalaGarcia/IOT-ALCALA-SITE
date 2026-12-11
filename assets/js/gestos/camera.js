export class Camera {
  constructor(video){this.video=video;this.stream=null;}
  async open(){
    if(!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no ofrece getUserMedia. Usa HTTPS o localhost.");
    this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:1280},height:{ideal:720}}});
    this.video.srcObject=this.stream;
    await this.video.play();
    return this.stream;
  }
  close(){
    this.video.pause(); this.video.srcObject=null;
    this.stream?.getTracks().forEach(track=>track.stop()); this.stream=null;
  }
  get active(){return !!this.stream?.getVideoTracks().some(t=>t.readyState==="live");}
}
