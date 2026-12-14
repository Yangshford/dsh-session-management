import {build} from 'esbuild'
await build({entryPoints:['src/client.jsx'],outfile:'lib/client.js',bundle:true,platform:'browser',target:'chrome110',format:'iife',charset:'utf8',loader:{'.css':'text'},legalComments:'none'})
