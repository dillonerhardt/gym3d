// Small geometry helpers for the gap pieces: tagged meshes, tubes, pads, feet.
// Metres, Y up, +Z front. Every mesh is finish-tagged; build() still calls initFinish.
import * as THREE from 'three';
import * as G from '../../geometry/index.js';
import { finishTag } from '../../core/finish.js';
import { createUpholsteredPadGeometry } from './upholstered-pad.js';
import { PartBin, cylY } from './linear-carriage.js';
import { alongAxis } from './lever-arm.js';

export const I = G.INCH;
export const V = ( x = 0, y = 0, z = 0 ) => new THREE.Vector3( x, y, z );
export const X = V( 1, 0, 0 ), Y = V( 0, 1, 0 ), Z = V( 0, 0, 1 );

export const TAGS = {
	frame: [ 'frame', { seed: 1, params: { roughness: 0.42, wear: 0.1 } } ],
	arm: [ 'arm', { seed: 2, params: { roughness: 0.42, wear: 0.1 } } ],
	metal: [ 'metal', { seed: 3, family: 'turned' } ],
	hardware: [ 'hardware', { seed: 4 } ],
	rubber: [ 'rubber', { seed: 5 } ],
	plastic: [ 'plastic', { seed: 6, params: { roughness: 0.5 } } ],
	upholstery: [ 'upholstery', { seed: 7, params: { stitch: { offsets: [ - 0.006 ] } } } ],
	grip: [ 'grips', { seed: 8, params: { roughness: 0.7 } } ],
	accent: [ 'accent', { seed: 9 } ],
	shroud: [ 'shroud', { seed: 10 } ],
	sheave: [ 'sheaves', { seed: 11 } ],
	screen: [ 'screen', { seed: 12 } ],
	belt: [ 'belt', { seed: 13 } ],
};

export function mesh( geo, slot, name, parent, tag = {} ) {

	const m = new THREE.Mesh( geo );
	m.name = name;
	m.castShadow = m.receiveShadow = true;
	finishTag( m, slot, tag );
	parent.add( m );
	return m;

}

export function box( w, h, d, r = 0.004 ) {

	return G.createBevelBoxGeometry( {
		width: w, height: h, depth: d,
		radius: Math.min( r, w / 3, h / 3, d / 3 ),
		segments: 2,
	} );

}

export function tubeY( w, d, len ) {

	return G.createTubeGeometry( { width: w, depth: d, length: len, capped: true } );

}

/** Rectangular tube from a to b. */
export function tubeBetween( a, b, w, d ) {

	const dir = b.clone().sub( a );
	const len = dir.length();
	const geo = tubeY( w, d, len );
	geo.applyMatrix4( alongAxis( a, dir.normalize() ) );
	return geo;

}

export function disc( radius, length, axis = Y ) {

	const geo = G.createChamferedCylinderGeometry( { radius, length, chamfer: Math.min( 0.002, radius * 0.15 ), axis: 'y', segments: 28 } );
	const ax = axis?.x !== undefined ? axis : axis === 'x' ? X : axis === 'z' ? Z : Y;
	if ( Math.abs( ax.x ) > 0.9 ) geo.rotateZ( Math.PI / 2 );
	else if ( Math.abs( ax.z ) > 0.9 ) geo.rotateX( Math.PI / 2 );
	return geo;

}

export function pad( w, len, t = 0.06 ) {

	return createUpholsteredPadGeometry( { width: w, length: len, thickness: t, cornerRadius: 0.03, crown: 0.008 } );

}

export function foot( parent, x, z ) {

	mesh( box( 0.09, 0.012, 0.09, 0.002 ), 'frame', 'foot-plate', parent ).position.set( x, 0.006, z );
	mesh( box( 0.078, 0.01, 0.078, 0.002 ), 'rubber', 'foot-sole', parent ).position.set( x, 0.005, z );

}

/** Shift every child so the footprint is centred on X/Z and the lowest point sits on y = 0. */
export function seatOnFloor( root ) {

	root.updateMatrixWorld( true );
	const box3 = new THREE.Box3().setFromObject( root );
	const c = box3.getCenter( new THREE.Vector3() );
	const shift = new THREE.Vector3( - c.x, - box3.min.y, - c.z );
	for ( const child of root.children ) child.position.add( shift );
	root.updateMatrixWorld( true );
	const fitted = new THREE.Box3().setFromObject( root );
	const size = fitted.getSize( new THREE.Vector3() );
	root.userData.dims = { width: size.x, depth: size.z, height: size.y };
	return shift;

}

export function addBin( parent, bin, prefix, tags = TAGS ) {

	const meshes = bin.meshes( prefix, tags );
	parent.add( ...meshes );
	return meshes;

}

export { PartBin, cylY, alongAxis, G };
