// Cardio gap pieces: upright, recumbent and spin bikes, an elliptical, and a ski ergometer.
// Crank / stride phase is periodic over 0..1. Seat and resistance stay live options.
import * as THREE from 'three';
import { initFinish } from '../../core/finish.js';
import { mesh, box, tubeY, tubeBetween, disc, pad, foot, seatOnFloor, V } from './piece-kit.js';

const clamp = ( v, a, b ) => Math.min( b, Math.max( a, v ) );
const wrap = ( p ) => { const x = Number( p ) || 0; return x - Math.floor( x ); };

function crankPose( phase, radius ) {

	const a = wrap( phase ) * Math.PI * 2;
	return { y: Math.sin( a ) * radius, z: Math.cos( a ) * radius, a };

}

function addConsole( parent, y, z ) {

	const consoleGroup = new THREE.Group();
	consoleGroup.name = 'console';
	parent.add( consoleGroup );
	mesh( box( 0.22, 0.14, 0.04, 0.008 ), 'plastic', 'console-body', consoleGroup ).position.set( 0, y, z );
	const screen = mesh( box( 0.16, 0.09, 0.006, 0.002 ), 'screen', 'console-screen', consoleGroup );
	screen.position.set( 0, y + 0.01, z - 0.02 );
	screen.rotation.x = - 0.35;
	return consoleGroup;

}

function addCrank( parent, origin, radius ) {

	const crank = new THREE.Group();
	crank.name = 'crank';
	crank.position.copy( origin );
	parent.add( crank );
	mesh( disc( 0.018, 0.16, V( 1, 0, 0 ) ), 'metal', 'bottom-bracket', crank );
	for ( const s of [ - 1, 1 ] ) {

		const arm = new THREE.Group();
		arm.name = s < 0 ? 'crank-left' : 'crank-right';
		crank.add( arm );
		mesh( box( 0.018, 0.02, radius, 0.004 ), 'metal', 'crank-arm', arm ).position.set( s * 0.09, 0, radius / 2 );
		const pedal = mesh( box( 0.11, 0.028, 0.09, 0.004 ), 'plastic', s < 0 ? 'pedal-left' : 'pedal-right', arm );
		pedal.position.set( s * 0.13, 0, radius );
		arm.rotation.x = s < 0 ? Math.PI : 0;

	}

	return crank;

}

export function buildBike( meta, options, kind ) {

	const o = { crank: 0, cadence: 70, seatHeight: 5, resistance: 4, finish: undefined, ...options };
	const root = new THREE.Group();
	root.name = meta.id;
	const frame = new THREE.Group();
	frame.name = 'frame';
	root.add( frame );

	const spec = {
		upright: { len: 1.05, seatZ: - 0.28, barZ: 0.28, barY: 1.05, flyR: 0.16, flyZ: 0.38, railY: 0.16 },
		recumbent: { len: 1.55, seatZ: - 0.42, barZ: 0.05, barY: 0.72, flyR: 0.15, flyZ: 0.55, railY: 0.14 },
		spin: { len: 1.12, seatZ: - 0.22, barZ: 0.32, barY: 1.08, flyR: 0.23, flyZ: 0.4, railY: 0.18 },
	}[ kind ];

	mesh( tubeBetween( V( 0, spec.railY, - spec.len / 2 ), V( 0, spec.railY, spec.len / 2 ), 0.06, 0.04 ), 'frame', 'base-rail', frame );
	mesh( tubeBetween( V( - 0.22, 0.04, - spec.len / 2 + 0.05 ), V( 0.22, 0.04, - spec.len / 2 + 0.05 ), 0.05, 0.04 ), 'frame', 'rear-stab', frame );
	mesh( tubeBetween( V( - 0.24, 0.04, spec.len / 2 - 0.05 ), V( 0.24, 0.04, spec.len / 2 - 0.05 ), 0.05, 0.04 ), 'frame', 'front-stab', frame );
	foot( frame, - 0.22, - spec.len / 2 + 0.05 );
	foot( frame, 0.22, - spec.len / 2 + 0.05 );
	foot( frame, - 0.24, spec.len / 2 - 0.05 );
	foot( frame, 0.24, spec.len / 2 - 0.05 );

	const fly = new THREE.Group();
	fly.name = 'flywheel';
	root.add( fly );
	const flywheel = mesh( disc( spec.flyR, kind === 'spin' ? 0.04 : 0.05, V( 1, 0, 0 ) ), 'metal', 'flywheel-disc', fly );
	flywheel.position.set( 0, spec.railY + spec.flyR + 0.02, spec.flyZ );
	if ( kind !== 'spin' ) {

		const cover = mesh( disc( spec.flyR + 0.02, 0.07, V( 1, 0, 0 ) ), 'plastic', 'flywheel-cover', frame );
		cover.position.set( 0.04, spec.railY + spec.flyR + 0.02, spec.flyZ );

	}

	mesh( tubeBetween( V( 0, spec.railY, spec.seatZ ), V( 0, kind === 'recumbent' ? 0.42 : 0.78, spec.seatZ ), 0.05, 0.05 ), 'frame', 'seat-mast', frame );
	const seat = new THREE.Group();
	seat.name = 'seat';
	root.add( seat );
	const saddle = mesh( pad( kind === 'spin' ? 0.16 : 0.28, kind === 'recumbent' ? 0.32 : 0.24, 0.05 ), 'upholstery', 'saddle', seat );
	saddle.position.set( 0, kind === 'recumbent' ? 0.46 : 0.86, spec.seatZ );
	if ( kind === 'recumbent' ) {

		const back = mesh( pad( 0.34, 0.42, 0.05 ), 'upholstery', 'back-pad', seat );
		back.rotation.x = - 1.15;
		back.position.set( 0, 0.62, spec.seatZ - 0.16 );

	}

	mesh( tubeBetween( V( 0, spec.railY, spec.barZ ), V( 0, spec.barY, spec.barZ ), 0.045, 0.04 ), 'frame', 'bar-mast', frame );
	const bars = mesh( tubeBetween( V( - 0.22, spec.barY, spec.barZ ), V( 0.22, spec.barY, spec.barZ ), 0.028, 0.028 ), 'frame', 'handlebar', frame );
	mesh( box( 0.08, 0.028, 0.028, 0.006 ), 'rubber', 'grip-left', frame ).position.set( - 0.26, spec.barY, spec.barZ );
	mesh( box( 0.08, 0.028, 0.028, 0.006 ), 'rubber', 'grip-right', frame ).position.set( 0.26, spec.barY, spec.barZ );
	if ( kind === 'spin' ) {

		mesh( tubeBetween( V( - 0.16, spec.barY, spec.barZ ), V( - 0.16, spec.barY - 0.12, spec.barZ + 0.1 ), 0.024, 0.024 ), 'frame', 'drop-left', frame );
		mesh( tubeBetween( V( 0.16, spec.barY, spec.barZ ), V( 0.16, spec.barY - 0.12, spec.barZ + 0.1 ), 0.024, 0.024 ), 'frame', 'drop-right', frame );

	}

	addConsole( frame, spec.barY + 0.12, spec.barZ - 0.02 );
	const crank = addCrank( root, V( 0, spec.railY + 0.02, 0.02 ), 0.17 );

	const damper = new THREE.Group();
	damper.name = 'resistance';
	damper.position.set( 0.06, spec.barY - 0.1, spec.barZ );
	root.add( damper );
	mesh( box( 0.018, 0.09, 0.014, 0.002 ), 'accent', 'resistance-lever', damper );

	seatOnFloor( root );
	const seatBase = seat.position.y;
	const state = { crank: 0, cadence: 70, seatHeight: 5, resistance: 4 };

	root.userData.setCrank = ( p ) => {

		const ph = wrap( p );
		crank.rotation.x = ph * Math.PI * 2;
		fly.rotation.x = ph * Math.PI * 2 * 4;
		state.crank = ph;
		return state;

	};
	root.userData.setCadence = ( n ) => {

		state.cadence = clamp( Math.round( Number( n ) || 0 ), 30, 120 );
		return state.cadence;

	};
	root.userData.setSeatHeight = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 1 ), 1, 8 );
		seat.position.y = seatBase + ( k - 5 ) * 0.02;
		state.seatHeight = k;
		return k;

	};
	root.userData.setResistance = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 1 ), 1, 8 );
		damper.rotation.x = ( k - 1 ) * 0.08;
		state.resistance = k;
		return k;

	};
	root.userData.state = state;
	root.userData.parts = { frame, seat, crank, flywheel: fly, resistance: damper };
	root.userData.setSeatHeight( o.seatHeight );
	root.userData.setResistance( o.resistance );
	root.userData.setCadence( o.cadence );
	root.userData.setCrank( o.crank );
	return initFinish( root, meta, o.finish );

}

export function buildElliptical( meta, options = {} ) {

	const o = { stride: 0, cadence: 60, resistance: 5, incline: 0, finish: undefined, ...options };
	const root = new THREE.Group();
	root.name = meta.id;
	const frame = new THREE.Group();
	frame.name = 'frame';
	root.add( frame );
	mesh( tubeBetween( V( 0, 0.12, - 0.85 ), V( 0, 0.12, 0.9 ), 0.07, 0.05 ), 'frame', 'base-rail', frame );
	mesh( tubeBetween( V( - 0.28, 0.05, - 0.8 ), V( 0.28, 0.05, - 0.8 ), 0.05, 0.04 ), 'frame', 'rear-stab', frame );
	mesh( tubeBetween( V( - 0.3, 0.05, 0.82 ), V( 0.3, 0.05, 0.82 ), 0.05, 0.04 ), 'frame', 'front-stab', frame );
	foot( frame, - 0.28, - 0.8 );
	foot( frame, 0.28, - 0.8 );
	foot( frame, - 0.3, 0.82 );
	foot( frame, 0.3, 0.82 );
	mesh( tubeBetween( V( 0, 0.12, 0.7 ), V( 0, 1.35, 0.62 ), 0.05, 0.045 ), 'frame', 'mast', frame );
	addConsole( frame, 1.42, 0.58 );

	const ramp = new THREE.Group();
	ramp.name = 'ramp';
	root.add( ramp );
	mesh( box( 0.42, 0.03, 1.15, 0.006 ), 'frame', 'ramp-deck', ramp ).position.set( 0, 0.2, - 0.05 );

	const fly = new THREE.Group();
	fly.name = 'flywheel';
	root.add( fly );
	mesh( disc( 0.18, 0.05, V( 1, 0, 0 ) ), 'metal', 'flywheel-disc', fly ).position.set( 0, 0.32, 0.62 );

	const arms = {};
	for ( const s of [ - 1, 1 ] ) {

		const side = s < 0 ? 'left' : 'right';
		const pedal = new THREE.Group();
		pedal.name = `pedal-${side}`;
		root.add( pedal );
		mesh( box( 0.14, 0.03, 0.32, 0.006 ), 'plastic', 'pedal-plate', pedal );
		const arm = new THREE.Group();
		arm.name = `arm-${side}`;
		root.add( arm );
		mesh( tubeBetween( V( 0, 0, 0 ), V( 0, 0.85, 0 ), 0.03, 0.03 ), 'frame', 'moving-handle', arm );
		mesh( box( 0.03, 0.12, 0.03, 0.006 ), 'rubber', 'handle-grip', arm ).position.set( 0, 0.88, 0 );
		arms[ side ] = { pedal, arm, sign: s };

	}

	const damper = new THREE.Group();
	damper.name = 'resistance';
	root.add( damper );
	mesh( box( 0.02, 0.07, 0.012, 0.002 ), 'accent', 'resistance-lever', damper ).position.set( 0.1, 1.2, 0.55 );

	for ( const side of [ 'left', 'right' ] ) {

		const a = arms[ side ];
		a.arm.position.set( a.sign * 0.28, 0.62, 0.28 );
		mesh( tubeBetween( V( a.sign * 0.28, 0.22, 0.05 ), V( a.sign * 0.28, 0.62, 0.28 ), 0.03, 0.03 ), 'frame', `arm-link-${side}`, frame );

	}

	seatOnFloor( root );
	const bases = {};
	for ( const side of [ 'left', 'right' ] ) bases[ side ] = { pedal: arms[ side ].pedal.position.clone(), arm: arms[ side ].arm.position.clone() };
	const state = { stride: 0, cadence: 60, resistance: 5, incline: 0 };
	root.userData.setStride = ( p ) => {

		const ph = wrap( p );
		for ( const side of [ 'left', 'right' ] ) {

			const a = arms[ side ];
			const pose = crankPose( ph + ( a.sign < 0 ? 0.5 : 0 ), 1 );
			a.pedal.position.copy( bases[ side ].pedal ).add( V( 0, pose.y * 0.05, pose.z * 0.2 ) );
			a.arm.position.copy( bases[ side ].arm );
			a.arm.rotation.x = pose.z * 0.28;

		}

		fly.rotation.x = ph * Math.PI * 2 * 3;
		state.stride = ph;
		return state;

	};
	root.userData.setCadence = ( n ) => { state.cadence = clamp( Math.round( Number( n ) || 0 ), 30, 120 ); return state.cadence; };
	root.userData.setResistance = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 1 ), 1, 10 );
		damper.rotation.x = ( k - 1 ) * 0.07;
		state.resistance = k;
		return k;

	};
	root.userData.setIncline = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 0 ), 0, 10 );
		ramp.rotation.x = - k * 0.012;
		state.incline = k;
		return k;

	};
	root.userData.state = state;
	root.userData.parts = { frame, ramp, flywheel: fly, arms };
	root.userData.setResistance( o.resistance );
	root.userData.setIncline( o.incline );
	root.userData.setCadence( o.cadence );
	root.userData.setStride( o.stride );
	return initFinish( root, meta, o.finish );

}

export function buildSkiErg( meta, options = {} ) {

	const o = { stroke: 0, damper: 5, finish: undefined, ...options };
	const root = new THREE.Group();
	root.name = meta.id;
	const frame = new THREE.Group();
	frame.name = 'frame';
	root.add( frame );
	mesh( box( 0.62, 0.06, 0.7, 0.01 ), 'frame', 'base', frame ).position.set( 0, 0.03, 0 );
	foot( frame, - 0.24, - 0.26 );
	foot( frame, 0.24, - 0.26 );
	foot( frame, - 0.24, 0.26 );
	foot( frame, 0.24, 0.26 );
	mesh( tubeY( 0.07, 0.05, 2.05 ), 'frame', 'mast', frame ).position.set( 0, 0.06, - 0.18 );
	mesh( tubeBetween( V( - 0.28, 2.05, - 0.18 ), V( 0.28, 2.05, - 0.18 ), 0.04, 0.04 ), 'frame', 'head', frame );
	mesh( tubeBetween( V( - 0.22, 2.02, - 0.18 ), V( - 0.22, 2.02, 0.06 ), 0.02, 0.02 ), 'frame', 'cord-arm-left', frame );
	mesh( tubeBetween( V( 0.22, 2.02, - 0.18 ), V( 0.22, 2.02, 0.06 ), 0.02, 0.02 ), 'frame', 'cord-arm-right', frame );
	addConsole( frame, 1.45, - 0.12 );

	const fly = new THREE.Group();
	fly.name = 'flywheel';
	root.add( fly );
	mesh( disc( 0.16, 0.08, V( 1, 0, 0 ) ), 'plastic', 'flywheel-housing', fly ).position.set( 0, 0.28, - 0.18 );

	const handles = new THREE.Group();
	handles.name = 'handles';
	root.add( handles );
	for ( const s of [ - 1, 1 ] ) {

		mesh( box( 0.034, 0.18, 0.034, 0.008 ), 'grips', s < 0 ? 'grip-left' : 'grip-right', handles ).position.set( s * 0.22, 1.78, 0.06 );
		mesh( tubeBetween( V( s * 0.22, 2.02, 0.06 ), V( s * 0.22, 1.87, 0.06 ), 0.006, 0.006 ), 'cable', s < 0 ? 'cord-left' : 'cord-right', handles );

	}

	const damper = new THREE.Group();
	damper.name = 'damper';
	root.add( damper );
	mesh( box( 0.05, 0.012, 0.02, 0.002 ), 'accent', 'damper-lever', damper ).position.set( 0.12, 0.34, - 0.08 );

	seatOnFloor( root );
	const handleBase = handles.position.y;
	const state = { stroke: 0, damper: 5 };
	root.userData.setStroke = ( u ) => {

		const t = clamp( Number( u ) || 0, 0, 1 );
		handles.position.y = handleBase - t * 0.7;
		fly.rotation.x = t * Math.PI * 2;
		state.stroke = t;
		return state;

	};
	root.userData.setDamper = ( n ) => {

		const k = clamp( Math.round( Number( n ) || 1 ), 1, 10 );
		damper.rotation.z = ( k - 1 ) * 0.06;
		state.damper = k;
		return k;

	};
	root.userData.state = state;
	root.userData.parts = { frame, handles, flywheel: fly, damper };
	root.userData.setDamper( o.damper );
	root.userData.setStroke( o.stroke );
	return initFinish( root, meta, o.finish );

}
