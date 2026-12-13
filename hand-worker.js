// Local assets only. No image ever leaves the worker except the 21 points.
let detector;
function fail(err) {
  self.postMessage({error: String(err.message || err)});
}
async function init() {
  const base = new URL('vision-1.4.0/', self.location.href);
  importScripts(new URL('vision_bundle.js', base).href);
  const files = await Vision.FilesetResolver.forVisionTasks(base.href.slice(0, -1));
  detector = await Vision.HandLandmarker.createFromOptions(files, {
    baseOptions: {modelAssetPath: new URL('hand_landmarker.task',base).href, delegate:'CPU'},
    runningMode:'VIDEO', numHands:1,
    minHandDetectionConfidence:.47, minHandPresenceConfidence:.45, minTrackingConfidence:.5
  });
  self.postMessage({ready:true});
}
self.onmessage = ({data:{image, at}})=>{
  try {
    const result=detector.detectForVideo(image, at);
    self.postMessage({points:result.landmarks[0]?.map(v=>[v.x,v.y]) || [], at});
  } catch(e){fail(e)}
  finally{image.close()}
};
init().catch(fail);
