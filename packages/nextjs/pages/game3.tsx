import React from "react";
import Head from "next/head";
import type { NextPage } from "next";
import Game3 from "~~/components/Game3";

const GameArea3: NextPage = () => {
  return (
    <div>
      <Head>
        <title>Eat The BOP | Ethereum City</title>
        <meta
          name="description"
          content="Explore Ethereum City in Eat The BOP, a maze arcade game from MHGN Hoarder Labs."
        />
        {/* We are importing the font this way to lighten the size of SE2. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree&display=swap" rel="stylesheet" />
      </Head>
      <div>
        <Game3 />
      </div>
      <div className="text-center mt-8 bg-secondary p-10">
        <h1 className="text-4xl my-0">Ethereum City</h1>
        <p className="text-neutral">
          You have reached the final area in this arcade run. Return to the arcade to choose another route.
        </p>
      </div>
    </div>
  );
};

export default GameArea3;
