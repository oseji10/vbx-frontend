"use client";

import React from "react";
import Head from "next/head";

import ConnectionCards from "../components/vbx/ConnectionCards";
import { VBX_EVENT } from "../lib/vbx";

// Public page with just the Connection Exchange cards (no sign-in), for a QR code at the venue.
// Replaceable: overwrite public/assets/img/vbx-logo.png to change the logo.
const LOGO_SRC = "/assets/img/vbx-logo.png";

export default function ConnectPage() {
  return (
    <>
      <Head>
        <title>The Connection Exchange — VBX 2027</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="min-h-screen bg-[#eef2f9]">
        <header className="bg-gradient-to-br from-[#0A4DA2] to-[#0B2A5B] text-white">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex items-center gap-3">
            <span className="bg-white rounded-xl p-1.5">
              <img src={LOGO_SRC} alt="VBX logo" className="w-11 h-11 object-contain" />
            </span>
            <div>
              <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/75">{VBX_EVENT.kicker}</p>
              <p className="text-2xl font-black leading-none">{VBX_EVENT.title}</p>
            </div>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 pb-16">
          <ConnectionCards />
          <p className="mt-10 text-center text-sm text-gray-500">
            Registered? Open{" "}
            <a href="/me/" className="font-semibold text-[#0A4DA2] hover:underline">
              My VBX
            </a>{" "}
            for your ticket and 2027 Goal Card.
          </p>
        </main>
      </div>
    </>
  );
}
