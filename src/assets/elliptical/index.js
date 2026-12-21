import { buildElliptical } from '../_shared/cardio-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildElliptical( meta, options );

}
