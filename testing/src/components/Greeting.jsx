import React from 'react';

export default function Greeting({ name }) {
  if (!name) {
    return <p>Please enter your name.</p>;
  }

  return (
    <div>
      <h1>Hello, {name}!</h1>
      <p>Welcome to Mctaba Academy.</p>
    </div>
  );
}

