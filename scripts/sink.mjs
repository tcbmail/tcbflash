// A schematic section through the sink base, independent of any specific property.
export function sink() {
  return `<figure class="sink" data-watch>
    <svg viewBox="0 0 680 365" role="img" aria-label="Cutaway of a kitchen sink. A drop leaks from the joint just above the P-trap and pools on the cabinet floor." fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <pattern id="sink-hatch" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6L6 0" stroke="currentColor" stroke-width=".8"/>
        </pattern>
        <pattern id="sink-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" stroke="currentColor" stroke-opacity=".095"/>
        </pattern>
      </defs>
      <path d="M0 0H680V365H0Z" fill="url(#sink-grid)" stroke="none"/>
      <g opacity=".46" stroke-width=".9">
        <path d="M115 90H567M125 103H553M116 337H580M151 68V351M531 68V350M307 64V277" stroke-dasharray="7 4 1 4"/>
        <path d="M145 96L157 84M525 96L537 84M145 343L157 331M525 343L537 331M170 350V333M509 350V333"/>
      </g>
      <g class="sink-finish">
        <path d="M137 90H545V103H137ZM151 103H164V311H151ZM518 103H531V311H518ZM151 311H531V323H151Z" fill="url(#sink-hatch)" stroke="none"/>
        <path d="M170 324H509V337H170Z" fill="currentColor" fill-opacity=".11"/>
        <path d="M164 103H518V117H164ZM164 117H179V288L164 311Z" fill="currentColor" fill-opacity=".07" stroke="none"/>
        <path d="M164 311L183 293H501L518 311M183 293V104M501 293V104M164 286H183M501 286H518" stroke-opacity=".47"/>
      </g>
      <g stroke-width="2">
        <path class="sink-line" pathLength="1" d="M136 90H545V103H136ZM151 103V323H531V103M164 103V311H518V103M151 311H531M170 323V337H509V323"/>
        <path class="sink-line" pathLength="1" fill="var(--paper)" d="M203 89V85H218L224 135Q226 150 242 151L281 155H333L368 151Q384 150 386 135L392 85H405V89H396L390 137Q388 154 370 156L333 160H279L240 156Q222 154 220 137L214 89Z"/>
        <path class="sink-line" pathLength="1" d="M415 85V51Q415 28 390 27H363Q338 28 338 51V58H349V51Q349 39 363 38H390Q404 39 404 51V85M395 90V85H423V90M336 58H351V64H336ZM415 64L441 53L443 58L415 71"/>
      </g>
      <g class="sink-finish">
        <path d="M222 94L226 129Q228 145 242 146L280 150M343 50Q343 33 364 33H388M408 52V81M339 61H348M232 127L239 119M233 133L248 118M236 137L245 128"/>
        <path d="M404 103C402 153 460 117 460 170M414 103C414 138 470 111 470 170" stroke="#a83912" stroke-width="1.6"/>
        <path d="M409 105C409 146 465 114 465 170" stroke="#a83912" stroke-dasharray="2 4" stroke-width="3"/>
        <path d="M455 170H475V178H455ZM459 178V192H518V183H471V178M456 182H438V190H456M444 178V194H437V178ZM497 180V195H507V180Z" fill="var(--paper)" stroke-width="1.6"/>
        <path d="M459 174H471M464 179V189H477M501 183V192"/>
      </g>
      <g stroke-width="2">
        <path class="sink-line sink-pipe" pathLength="1" d="M276 160L284 172H330L338 160ZM296 172V198H318V172M296 210V232A40 40 0 0 0 376 232V221H354V232A18 18 0 0 1 318 232V210M354 221Q354 198 377 198H430V218H381Q376 218 376 221"/>
        <path class="sink-line sink-pipe" pathLength="1" fill="var(--paper)" d="M288 197H326V210H288ZM348 220H382V231H348ZM425 194H437V222H425Z"/>
      </g>
      <g class="sink-finish">
        <ellipse cx="444" cy="208" rx="15" ry="19" stroke-width="1.5"/>
        <path d="M437 198H444A10 10 0 0 1 444 218H437" fill="var(--paper)" stroke-width="1.6"/>
        <path d="M289 163L293 169H321M299 175V193M301 214V232A35 35 0 0 0 371 232M363 215Q364 204 380 203H419M293 200V206M298 200V206M316 200V206M321 200V206M353 223V228M358 223V228M371 223V228M376 223V228M429 200H433M429 205H433M429 210H433M429 215H433"/>
        <path d="M332 261L326 267M339 260L331 268M345 259L337 267M351 257L342 266M358 253L348 264M366 245L356 260" stroke-opacity=".6"/>
      </g>
      <g class="sink-notes" stroke="#a83912" stroke-width="1.6">
        <path d="M30 208H98L144 173H242L273 201M418 316L479 269H645"/>
        <circle cx="288" cy="205" r="15" stroke-dasharray="64 5 22 4"/>
        <circle cx="418" cy="316" r="3" fill="#a83912"/>
        <g stroke="none" fill="currentColor">
          <text x="29" y="168">A slow<tspan x="29" y="196">leak</tspan></text>
          <text x="548" y="228">Cabinet<tspan x="548" y="256">floor</tspan></text>
        </g>
        <g class="sink-pool">
          <path d="M240 303Q242 297 274 298Q292 291 327 299Q350 298 353 303Q340 308 315 306Q286 313 263 307Q243 308 240 303Z" fill="#ca5625" fill-opacity=".22"/>
          <ellipse cx="285" cy="302" rx="27" ry="4" class="sink-ripple"/>
        </g>
        <path class="sink-drop" d="M288 210C287 214 282 218 282 223A6 6 0 0 0 294 223C294 218 289 214 288 210Z" stroke="none" fill="#b03d14"/>
      </g>
    </svg>
    <figcaption>Concept sketch / Under the sink</figcaption>
  </figure>`;
}
