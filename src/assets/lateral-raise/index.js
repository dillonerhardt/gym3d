import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'lateral-raise',
		workKey: 'raise',
		seatY: 0.48,
		seatZ: 0.16,
		back: true,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			for ( const s of [ -1, 1 ] ) {
				const wing = new THREE.Group();
				wing.name = s < 0 ? 'arm-left' : 'arm-right';
				wing.position.set( s * 0.16, 0.95, 0.05 );
				group.add( wing );
				mesh( tubeBetween( V( 0, 0, 0 ), V( s * 0.22, -0.28, 0.04 ), 0.03, 0.028 ), 'arm', 'raise-arm', wing );
				const p = mesh( pad( 0.1, 0.18, 0.04 ), 'upholstery', 'arm-pad', wing );
				p.position.set( s * 0.24, -0.32, 0.04 );
				wing.userData.side = s;
			}
			const cable = V( -0.46, 0.95, 0.05 );
			return { group, cable, apply( u ) {
				for ( const wing of group.children ) wing.rotation.z = wing.userData.side * u * 0.9;
				return V( 0, u * 0.12, 0 );
			} };
		
		},
	} );

}
