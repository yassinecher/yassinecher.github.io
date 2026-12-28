import { ImageBitmapLoader, ImageLoader, Loader, Texture } from "three";

// Unpacking a picture of 2048 by 2048 takes a while, and by default it happens when the picture is
// first drawn: the page cannot move meanwhile. This loader has it done beside the page, before.
// (Not in Safari, whose version of it had faults: three's own GLTFLoader leaves it out as well.)
const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const Images = safari || typeof createImageBitmap === "undefined" ? ImageLoader : ImageBitmapLoader;

/** For useLoader, or `new PictureLoader().loadAsync(url)`: a texture with its picture in it. */
export class PictureLoader extends Loader {
  load(url, onLoad, onProgress, onError) {
    const texture = new Texture();
    texture.flipY = false; // a picture that is unpacked cannot be turned any more
    const put = (image) => {
      texture.image = image;
      texture.needsUpdate = true;
      onLoad?.(texture);
    };
    new Images(this.manager).load(url, put, onProgress, onError);
    return texture;
  }
}
