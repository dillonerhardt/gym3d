import * as THREE from 'three';
import { buildSelectorized } from '../_shared/sel-machine.js';
import { mesh, box, tubeBetween, pad, V } from '../_shared/piece-kit.js';
import meta from './meta.json';

export function build( options = {} ) {

	return buildSelectorized( meta, options, {
		id: 'pec-fly',
		workKey: 'fly',
		seatY: 0.48,
		seatZ: 0.18,
		back: true,
		work() {

			const group = new THREE.Group();
			group.name = 'arm';
			const pivot = V( 0.04, 1.05, -0.02 );
			group.position.copy( pivot );
			for ( const s of [ -1, 1 ] ) {
				const wing = new THREE.Group();
				wing.name = s < 0 ? 'wing-left' : 'wing-right';
				group.add( wing );
				mesh( tubeBetween( V( 0, 0, 0 ), V( s * 0.22, -0.28, 0.16 ), 0.04, 0.032 ), 'arm', 'fly-arm', wing );
				const p = mesh( pad( 0.14, 0.32, 0.05 ), 'upholstery', 'arm-pad', wing );
				p.rotation.z = s * 0.15;
				p.position.set( s * 0.24, -0.36, 0.18 );
				wing.userData.side = s;
			}
			const cable = V( -0.46, 1.05, 0.08 );
			return { group, cable, apply( u ) {
				for ( const wing of group.children ) wing.rotation.y = -wing.userData.side * u * 0.7;
				return V( 0, 0, u * 0.12 );
			} };
		
		},
	} );

}
