// Selectorized chest press: seated press with a weight stack and two forward handles.
import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'chest-press',
		workKey: 'press',
		seatY: 0.48,
		seatZ: 0.22,
		work( { frame } ) {

			const group = new THREE.Group();
			group.name = 'arm';
			mesh( tubeBetween( V( 0.02, 0.1, 0.02 ), V( 0.02, 0.92, 0.02 ), 0.05, 0.04 ), 'frame', 'press-post', frame );
			const restZ = 0.42;
			for ( const s of [ - 1, 1 ] ) {

				mesh( tubeBetween( V( s * 0.2, 0.92, 0.02 ), V( s * 0.22, 0.78, restZ ), 0.04, 0.03 ), 'arm', s < 0 ? 'press-arm-left' : 'press-arm-right', group );
				mesh( box( 0.034, 0.034, 0.14, 0.006 ), 'grips', s < 0 ? 'grip-left' : 'grip-right', group ).position.set( s * 0.22, 0.78, restZ + 0.08 );

			}

			mesh( tubeBetween( V( - 0.2, 0.92, 0.02 ), V( 0.2, 0.92, 0.02 ), 0.04, 0.03 ), 'arm', 'press-cross', group );
			const cable = V( - 0.46, 0.92, 0.02 );
			return {
				group,
				cable,
				apply( u ) {

					const dz = u * 0.28;
					group.position.z = dz;
					return V( 0, 0, dz );

				},
			};

		},
	} );

}
