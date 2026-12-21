import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'hip-adduction',
		workKey: 'close',
		seatY: 0.48,
		seatZ: 0.2,
		back: true,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			for ( const s of [ -1, 1 ] ) {
				const wing = new THREE.Group();
				wing.name = s < 0 ? 'pad-left' : 'pad-right';
				wing.position.set( s * 0.28, 0.5, 0.28 );
				wing.rotation.y = s * 0.5;
				group.add( wing );
				const p = mesh( pad( 0.1, 0.28, 0.05 ), 'upholstery', 'thigh-pad', wing );
				p.rotation.z = Math.PI / 2;
				wing.userData.side = s;
				wing.userData.rest = s * 0.5;
			}
			const cable = V( -0.46, 0.55, 0.22 );
			return { group, cable, apply( u ) {
				for ( const wing of group.children ) wing.rotation.y = wing.userData.rest * ( 1 - u );
				return V( 0, 0, u * 0.1 );
			} };
		
		},
	} );

}
