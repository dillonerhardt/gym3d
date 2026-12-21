import { buildBike } from '../_shared/cardio-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildBike( meta, options, 'recumbent' );

}
