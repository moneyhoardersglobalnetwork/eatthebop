import React from "react";
import Head from "next/head";
import type { NextPage } from "next";
import Game2 from "~~/components/Game2";

const GameArea2: NextPage = () => {
  return (
    <div>
      <Head>
        <title>Eat The BOP | Bitcoin Territory</title>
        <meta
          name="description"
          content="Explore Bitcoin Territory in Eat The BOP, a maze arcade game from MHGN Hoarder Labs."
        />
        {/* We are importing the font this way to lighten the size of SE2. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree&display=swap" rel="stylesheet" />
      </Head>
      <div>
        <Game2 />
      </div>
      <div className="text-center mt-8 bg-secondary p-10">
        <h1 className="text-4xl my-0">Bitcoin Territory</h1>
        <p className="text-neutral">
          Keep exploring the MHGN arcade and take your maze skills to the next area.
        </p>
      </div>
    </div>
  );
};

export default GameArea2;
