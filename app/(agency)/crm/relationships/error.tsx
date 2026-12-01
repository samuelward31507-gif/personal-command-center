"use client";

export default function RelationshipError({reset}:{reset:()=>void}){
  return <main className="rel-page"><h1>Relationships</h1><p role="alert">Your relationship records could not be loaded.</p><button onClick={reset}>Try again</button></main>;
}
