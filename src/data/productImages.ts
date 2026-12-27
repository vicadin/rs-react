import ceramicDripper from '../assets/images/product_ceramic_dripper.jpg';
import deskLamp from '../assets/images/product_desk_lamp.jpg';
import linenTote from '../assets/images/product_linen_tote.jpg';
import matteTumbler from '../assets/images/product_matte_tumbler.jpg';
import merinoThrow from '../assets/images/product_merino_throw.jpg';
import walnutStand from '../assets/images/product_walnut_stand.jpg';

const productImageMap: Record<string, string> = {
  'ceramic-dripper': ceramicDripper,
  'desk-lamp': deskLamp,
  'linen-tote': linenTote,
  'walnut-stand': walnutStand,
  'matte-tumbler': matteTumbler,
  'merino-throw': merinoThrow,
};

export function getProductImage(imageKey: string): string | undefined {
  return productImageMap[imageKey];
}
