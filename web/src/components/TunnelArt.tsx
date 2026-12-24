/** An illustrated route from a laptop to the edge. All labels describe a local example. */
export default function TunnelArt({ local, address }: { local: string, address: string }) {
  return (
    <div className="tunnel-art" aria-hidden="true">
      <svg viewBox="0 0 600 460" fill="none" stroke="#152041" strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round">
        <defs>
          <linearGradient id="screen" x2=".9" y2="1">
            <stop stopColor="#668bff" /><stop offset="1" stopColor="#3052ee" />
          </linearGradient>
          <linearGradient id="aluminium" x2="0" y2="1">
            <stop stopColor="#fff" /><stop offset="1" stopColor="#dee7ff" />
          </linearGradient>
          <path id="spark" d="M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z" />
        </defs>
        {/* Ground and lid */}
        <path fill="#e4ebff" stroke="none" d="M43 363q-14 -9 9 -17l186 -47q21 -5 39 3l118 50q20 10 -3 19l-176 59q-22 7 -37 -1Z" />
        <g transform="translate(-10 -16)">
          <path fill="#a6bafa" d="M95 361 53 228q-4 -15 10 -20l155 -50q14 -5 21 9l38 131Z" />
          <path fill="url(#aluminium)" d="M102 361 60 229q-4 -13 9 -18l155 -50q12 -4 17 9l40 131Z" />
          <path fill="url(#screen)" d="M110 347 73 229q-1 -5 4 -7l145 -47q5 -2 7 4l36 118Z" strokeWidth="2.6" />
          <path fill="white" opacity=".1" stroke="none" d="m82 223 52 -18 -18 132Zm64 -22 14 -5 -18 139 -14 4Z" />
          <circle cx="149" cy="192" r="1.8" fill="#152041" stroke="none"/>
          <path d="m135 253 23 11 -12 22m25 -7 27 -9" stroke="white" strokeWidth="9" />
          {/* Chassis and keyboard */}
          <path fill="#b3c5ff" d="M95 356v9q0 6 8 10l95 49q11 6 25 1l164 -55q10 -4 10 -12v-7l-179 57Z"/>
          <path fill="url(#aluminium)" d="M95 356 278 296l115 51q8 4 -1 8l-174 59q-11 4 -21 -1Z" />
          <g transform="matrix(1 -.328 1 .49 124 355)" strokeWidth="1.9" fill="#819efa">
            {[0,1,2,3].map(row => (
              <g key={row} transform={`translate(0 ${row * 16})`}>
                {(row === 3 ? [0,1,2,7,8,9] : [0,1,2,3,4,5,6,7,8,9]).map(key => (
                  <rect key={key} x={key*15} width={row === 3 && key === 2 ? 72 : 12} height="12" rx="2"/>
                ))}
              </g>
            ))}
            <rect x="44" y="67" width="61" height="28" rx="4" fill="#dae4ff" stroke="#758bbd" />
          </g>
          <path d="m134 385 8 4m5 3 6 3m114 -4 52 -18" strokeWidth="3"/>
        </g>
        {/* One looping packet trail and a folded paper plane */}
        <path className="packet-trail" d="M261 235C315 277 433 275 416 221C401 176 326 254 420 289C523 329 551 241 502 174"
          stroke="#4565f6" strokeWidth="3.3" strokeDasharray="6 10" />
        <g className="paper-plane">
          <path fill="#fff" d="m455 275 101 -33 -45 83 -13 -31Z" />
          <path fill="#afc2ff" d="m455 275 101 -33 -63 43 -4 29 -10 -29Z" />
          <path fill="#6587fb" d="m489 314 9 -20 58 -52 -63 43Z" />
          <path fill="#e3ebff" d="m489 314 18 -9 -9 -11Z" />
        </g>
        <g className="cloud-buddy">
          <path fill="#abc3ff" d="M366 183c-60 0 -66 -83 -12 -96 13 -75 118 -77 142 -10 65 -5 83 100 13 106Z" />
          <path fill="white" d="M357 174c-60 0 -66 -83 -12 -96 13 -75 118 -77 142 -10 65 -5 83 100 13 106Z" />
          <path d="M345 78q10 -2 20 1m122 -11q4 10 4 20"/>
          <path stroke="#dbe6ff" strokeWidth="6" d="M363 61q13 -25 41 -25m-78 81q-2 13 6 21" />
          <g className="buddy-eyes" fill="#152041" stroke="none">
            <ellipse cx="392" cy="110" rx="6.6" ry="11"/>
            <ellipse cx="454" cy="110" rx="6.6" ry="11"/>
          </g>
          <path d="M411 126c4 12 21 12 25 0" strokeWidth="4.5"/>
          <g fill="#ffb4a5" stroke="none">
            <ellipse cx="373" cy="127" rx="11" ry="5.5"/><ellipse cx="474" cy="127" rx="11" ry="5.5"/>
          </g>
        </g>
        <g strokeWidth="2.6" fill="#ffd556">
          <use href="#spark" transform="translate(108 122) scale(1.2)" />
          <use href="#spark" transform="translate(556 58) scale(.9)" />
          <use href="#spark" transform="translate(428 368)" />
          <use href="#spark" transform="translate(77 147) scale(.55)" fill="#7292ff" />
          <use href="#spark" transform="translate(571 184) scale(.55)" fill="#7292ff" />
        </g>
        <path d="m253 114 13 -22m4 38 23 -9M41 301l-19 -7m22 23 -16 6" stroke="#4263f5" strokeWidth="4"/>
        <g className="art-labels" strokeWidth="1.6">
          <g transform="translate(41 426)">
            <rect width="190" height="36" rx="10" fill="white" stroke="#c5d1ef" />
            <path d="m17 13 5 5 -5 5m8 0h7" stroke="#3559ed" strokeWidth="2.4"/>
            <text x="42" y="23">{local}</text>
          </g>
          <g transform="translate(311 -31)">
            <rect width="229" height="36" rx="10" fill="white" stroke="#c5d1ef" />
            <circle cx="20" cy="18" r="5" fill="#19b87c" stroke="#cef5e8" strokeWidth="4" paintOrder="stroke" />
            <text x="35" y="23">{address}</text>
          </g>
        </g>
      </svg>
    </div>
  )
}
