import { bootstrapApplication } from '@angular/platform-browser';
import { Frame } from './frame';
import { Shell } from './shell';

const framed = new URLSearchParams(location.search).has('mode');

bootstrapApplication(framed ? Frame : Shell).catch((error: unknown) => console.error(error));
