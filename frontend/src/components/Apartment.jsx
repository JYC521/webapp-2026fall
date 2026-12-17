function Planter({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="leaves" fill="#84ceaf">
        <path d="M0 0Q-15-3-13-15Q0-13 0 0M0 0Q-6-13 2-23Q10-10 0 0" />
        <path fill="#b9d784" d="M0 0Q1-13 14-14Q13-3 0 0" />
      </g>
      <path fill="#ed9268" d="M-9-2H9L7 10H-7Z" />
    </g>
  );
}

function Balcony({ y, laundry }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x="121" width="156" height="48" fill="#ffe3bc" />
      <path fill="#2e5375" d="M131 7h51v37h-51zM196 7h68v37h-68z" />
      <path fill={laundry ? "#92bad3" : "#ffcf75"} d="M134 10h21v31h-21zM158 10h21v31h-21z" />
      <path className={laundry ? "window-light" : ""} fill="#ffd784" d="M199 10h29v31h-29zM231 10h30v31h-30z" />
      <path fill="#fff4cb" opacity=".55" d="M199 10h17l-17 30zM261 10h-13l13 26z" />
      {laundry ? (
        <>
          <path stroke="#153958" fill="none" d="M122 6q40 8 79 0" />
          <g className="laundry">
            <path fill="#fff9eb" d="M136 9l6 1q3 6 7 0h5l8 6-5 6-3-3v12h-18V19l-3 3-5-6Z" />
            <path fill="#f08d70" d="M168 10l18-1 1 18-18 1Z" />
            <path stroke="#fff4cb" d="M169 23l17-1" />
          </g>
          <Planter x={250} y={33} />
        </>
      ) : (
        <>
          <Planter x={146} y={33} />
          <Planter x={167} y={33} />
          <path fill="#fff4dc" d="M217 43q-2-13 5-15v-9l6 5h6l6-5v11q5 5 2 13Z" />
          <path stroke="#fff4dc" strokeWidth="4" fill="none" d="M241 41q14 1 10-12" />
        </>
      )}
      <path stroke="#264863" strokeWidth="2" d="M117 28h164M117 32h164" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} stroke="#264863" strokeWidth="2" d={`M${119 + i * 10} 28v16`} />
      ))}
      <path fill="#e18b62" d="M115 43h168v6H115z" />
      <path fill="#fff2da" d="M115 43h168v2H115z" />
    </g>
  );
}

export default function Apartment() {
  return (
    <svg className="apartment" viewBox="0 0 400 211" aria-hidden="true">
      <path fill="#ffe5a2" d="M67 22a20 20 0 1 0 22 28A21 21 0 0 1 67 22" />
      <path stroke="#fff6d7" strokeLinecap="round" d="M38 66h6m-3-3v6m56-48h6m-3-3v6m218 19h8m-4-4v8m39 22h6m-3-3v6M174 9h4m-2-2v4" />
      <path fill="#83b6de" opacity=".36" d="M8 201v-58h24v-30h25V91h36v35h26v75h163V95h21V72h40v53h26v34h22v42Z" />
      <path fill="#123962" d="M22 201v-47h25v-28h34v14h35v61h171v-86h32v21h37v65Z" />
      <path stroke="#ffd98c" strokeWidth="5" strokeDasharray="5 6" d="M54 139h20m-20 12h10m243-20h7m10 19h24m-24 12h13" />
      <path fill="none" stroke="#93b6cd" strokeWidth="2" d="M143 57V16m-17 6h34m-29 6h24m66 29V30h38v27" />
      <rect x="219" y="11" width="42" height="38" rx="9" fill="#b5cee0" />
      <path stroke="#6b91b0" strokeWidth="2" d="M219 21h42m-42 7h42m-42 7h42m-42 7h42" />
      <path stroke="#fff" strokeWidth="4" opacity=".6" d="M229 14v31" />
      <path fill="#e59368" d="M110 56h178v146H110z" />
      <path fill="#fff1ce" d="M105 53h188v6H105zM121 151h156v50H121z" />
      <Balcony y={59} laundry />
      <Balcony y={108} />
      <path fill="#224767" d="M178 157h42v45h-42zM131 162h32v24h-32zM235 162h32v24h-32z" />
      <path fill="#ffce75" d="M134 165h12v18h-12zM149 165h11v18h-11zM238 165h12v18h-12zM253 165h11v18h-11z" />
      <path fill="#79a7bc" d="M182 161h15v37h-15zM201 161h15v37h-15z" />
      <path fill="#f27458" d="M171 153h56l5 10h-66Z" />
      <path fill="#fff1cf" d="M179 153h7l-2 10h-8zm16 0h8v10h-8zm17 0h7l3 10h-8z" />
      <Planter x={93} y={191} />
      <Planter x={306} y={191} />
      <path stroke="#cee5f2" strokeWidth="2" strokeLinecap="round" d="M5 202h390m-310 6h52m108 0h67" />
    </svg>
  );
}
