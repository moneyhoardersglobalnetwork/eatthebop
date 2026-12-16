import React from "react";
import Head from "next/head";
import type { NextPage } from "next";
import Game from "~~/components/Game";

const GameMain: NextPage = () => {
  return (
    <div>
      <Head>
        <title>Eat The BOP | BOP Kingdom</title>
        <meta
          name="description"
          content="Explore BOP Kingdom in Eat The BOP, a maze arcade game from MHGN Hoarder Labs."
        />
        {/* We are importing the font this way to lighten the size of SE2. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree&display=swap" rel="stylesheet" />
      </Head>
      <div>
        <Game />
      </div>
      <div className="text-center mt-8 bg-secondary p-10">
        <h1 className="text-4xl my-0">BOP Kingdom</h1>
        <p className="text-neutral">
          Explore the next maze when you are ready. Find more token-themed boards in the MHGN arcade.
        </p>
      </div>
    </div>
  );
};

export default GameMain;
