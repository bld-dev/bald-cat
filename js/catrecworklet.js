/* catrecworklet.js - prende i campioni del microfono senza compressione e li manda alla pagina (js/catrec.js) */
class CatRec extends AudioWorkletProcessor {
    constructor() { super(); this.n = 0; this.b = [new Float32Array(2048), new Float32Array(2048)]; }
    process(ingressi) {
        const x = ingressi[0]; if (!x || !x.length) return true;
        this.b[0].set(x[0], this.n); this.b[1].set(x[1] || x[0], this.n); this.n += x[0].length;
        if (this.n >= 2048) { const p = this.b; this.port.postMessage(p, [p[0].buffer, p[1].buffer]); this.b = [new Float32Array(2048), new Float32Array(2048)]; this.n = 0; }
        return true;
    }
}
registerProcessor('catrec', CatRec);
