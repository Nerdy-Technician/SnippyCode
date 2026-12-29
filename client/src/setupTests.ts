// CRA's Jest 27 jsdom has no TextEncoder, which react-router 7 needs at import time
import { TextDecoder, TextEncoder } from 'util';

Object.assign(globalThis, { TextEncoder, TextDecoder });
