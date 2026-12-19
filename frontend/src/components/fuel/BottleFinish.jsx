import React, { useEffect, useState } from 'react';
import { useLoader } from '@react-three/fiber';
import { CanvasTexture, Matrix4, TextureLoader } from 'three';
import shaker from '../../images/gymfuel-shaker.png';

// The lid, latch, grip and handle are separate meshes. Project the single front
// photograph in the bottle's coordinate system so they share the same print.
export function useLidProjection() {
  const photo = useLoader(TextureLoader, shaker);
  const [viewToBottle] = useState(() => new Matrix4());
  function project(shader) {
    shader.uniforms.shakerPhoto = { value: photo };
    shader.uniforms.viewToBottle = { value: viewToBottle };
    shader.vertexShader = `
      uniform mat4 viewToBottle;
      varying vec3 bottlePosition;
      varying float frontWeight;
    ` + shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      bottlePosition = (viewToBottle * mvPosition).xyz;
      frontWeight = smoothstep(.87, .999, viewToBottle[2].z);
    `);
    shader.fragmentShader = `
      uniform sampler2D shakerPhoto;
      varying vec3 bottlePosition;
      varying float frontWeight;
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 pixel = vec2(488. + 520. * bottlePosition.x, 762. - 528. * bottlePosition.y);
      vec4 photo = texture2D(shakerPhoto, vec2(pixel.x / 1024., 1. - pixel.y / 1536.));
      outgoingLight = mix(outgoingLight, sRGBTransferEOTF(photo).rgb, frontWeight * photo.a);
      #include <opaque_fragment>
    `);
  }
  return { project, viewToBottle };
}

// A narrow wrap on the back, opposite the printed logo.
function scaleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.font = '600 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ML', 128, 80);
  ctx.textAlign = 'right';
  for (let tick = 0; tick <= 12; tick++) {
    const y = 115 + tick * 34;
    const major = tick % 2 === 0;
    const width = major ? 58 : 30;
    ctx.fillRect(128 - width / 2, y, width, major ? 4 : 2);
    if (major) ctx.fillText(String(700 - tick * 50), 85, y + 8);
  }
  return new CanvasTexture(canvas);
}

const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vEye;
  varying float frontWeight;
  void main() {
    vec4 pos = modelViewMatrix * vec4(position, 1.);
    vLocal = position;
    vNormal = normalMatrix * normal;
    vEye = -pos.xyz;
    frontWeight = smoothstep(.65, .999, modelViewMatrix[2].z);
    gl_Position = projectionMatrix * pos;
  }
`;

const fragmentShader = `
  uniform sampler2D artwork;
  uniform sampler2D graduation;
  uniform bool base;
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vEye;
  varying float frontWeight;

  float hash(vec3 p) {
    p = fract(p * vec3(.1031, .1030, .0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  // Condensation is anchored to the enamel so it turns with the bottle.
  float beads(vec2 uv, float density) {
    vec2 grid = uv * density;
    vec2 cell = floor(grid);
    float seed = hash(vec3(cell, 7.));
    vec2 offset = vec2(hash(vec3(cell, 1.)), hash(vec3(cell, 2.))) - .5;
    vec2 p = (fract(grid) - .5 - offset * .62) / (.035 + .09 * seed);
    p.y *= .8;
    float d = dot(p, p);
    float light = exp(-12. * dot(p + vec2(.33, -.38), p + vec2(.33, -.38)));
    return step(.72, seed) * (1. - smoothstep(.75, 1., d)) *
           (.58 * light - .095 * d - .08 * p.y);
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 eye = normalize(vEye);
    float facing = max(0., dot(n, eye));
    float height = base ? 0. : clamp(vLocal.y / 1.93 + .5, 0., 1.);
    float angle = atan(vLocal.x, vLocal.z);
    vec2 surface = vec2(angle * .48, vLocal.y);
    // Broad softbox to the left, narrow white and blue strip lights at grazing angles.
    float soft = pow(max(0., dot(n, normalize(vec3(-.72,.23,1.)))), 32.);
    float rim = pow(1. - facing, 3.5);
    float left = smoothstep(-.1, .65, -n.x);
    float right = smoothstep(-.1, .65, n.x);
    vec3 paint = mix(vec3(.001,.006,.065), vec3(.001,.017,.189), height);
    paint += soft * vec3(.019,.035,.109);
    paint += rim * (left * vec3(.68,.74,.89) + right * vec3(.0,.31,.84));
    paint += vec3(.006,.008,.011) * pow(max(dot(n,normalize(vec3(.46,.2,1.))),0.), 32.);
    float grain = hash(floor(vLocal * 600.)) - .5;
    paint = paint * (1. + grain * .20) + .0025 * grain;
    if (base) {
      paint *= .65 + .35 * smoothstep(-1.43, -1.31, vLocal.y);
      paint *= 1. - .55 * smoothstep(-1.265, -1.235, vLocal.y);
      vec2 uv = vec2((488. + vLocal.x * 511.) / 1024., (112. + (vLocal.y + 1.23) * 449.) / 1536.);
      vec4 foot = texture2D(artwork, uv);
      paint = mix(paint, sRGBTransferEOTF(foot).rgb,
                  frontWeight * foot.a * smoothstep(.04, .24, vLocal.z));
    } else {
      // Calibrated to the uploaded 1024 x 1536 bottle. Follow the tapered sides
      // and curved bottom seam so the actual enamel, print and drops turn together.
      float across = sin(angle);
      float radius = mix(225., 271., height);
      float seam = mix(1391., 1423., max(0., cos(angle)));
      vec2 pixel = vec2(488. + radius * across, mix(seam, 403., height));
      vec4 front = texture2D(artwork, vec2(pixel.x / 1024., 1. - pixel.y / 1536.));
      // Keep the white rim light outside the bounds of the printed letters.
      vec2 inside = step(vec2(280., 607.), pixel) * step(pixel, vec2(709., 888.));
      float ink = smoothstep(.32, .77, front.g) * inside.x * inside.y;
      vec2 backUV = vec2(.5 + atan(-vLocal.x, -vLocal.z) * .64, height);
      float ticks = texture2D(graduation, backUV).a * step(vLocal.z, 0.);
      vec3 white = vec3(.93,.94,.96) * (.6 + .4 * facing + .11 * soft + grain * .035);
      paint = mix(paint, white, ticks * .83);
      paint += (beads(surface, 8.) + .38 * beads(surface, 26.)) * vec3(.29,.39,.53);
      // Retain the photographed lighting at the front. At oblique angles the
      // studio lights take over so the bright edges don't rotate into the middle.
      float face = smoothstep(.11, .48, cos(angle)) * front.a;
      float coating = mix(.23 * smoothstep(.56, .86, cos(angle)), 1., frontWeight);
      vec3 photo = sRGBTransferEOTF(front).rgb;
      paint = mix(paint, photo, face * max(ink, coating));
      paint *= .40 + .60 * smoothstep(0.,.012, min(height, 1. - height));
    }
    gl_FragColor = vec4(max(vec3(0.),paint), 1.);
    #include <colorspace_fragment>
  }
`;

export default function BottleFinish({ base = false }) {
  const artwork = useLoader(TextureLoader, shaker);
  const [scale] = useState(() => base ? null : scaleTexture());
  useEffect(() => () => scale?.dispose(), [scale]);
  return (
    <shaderMaterial
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      uniforms={{ artwork: { value: artwork }, graduation: { value: scale }, base: { value: base } }}
    />
  );
}
