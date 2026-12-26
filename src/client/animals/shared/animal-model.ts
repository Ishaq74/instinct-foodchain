import type * as THREE from "three";
export interface AnimalModel {
 readonly group:THREE.Group;
 updateAnimation(speed:number,deltaSeconds:number,isDashing:boolean,groundHeight:number,wingAnimationAmplitude?:number):void;
 dispose():void;
}
