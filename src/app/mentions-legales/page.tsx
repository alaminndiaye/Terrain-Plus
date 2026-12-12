import React from 'react';
import Link from 'next/link';
import { Inter, Space_Grotesk } from 'next/font/google';
import { ArrowLeft } from 'lucide-react';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-landing-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-landing-sans',
  display: 'swap',
});

export default function MentionsLegalesPage() {
  return (
    <div
      className={`${spaceGrotesk.variable} ${inter.variable} min-h-screen bg-[#F8FAF7] px-4 py-10 text-[#10302B] text-[18px] leading-[1.6] sm:px-6`}
      style={{ fontFamily: 'var(--font-landing-sans), system-ui, sans-serif' }}
    >
      <div className="mx-auto max-w-3xl space-y-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-[17px] font-semibold text-[#10302B] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Retour à l’accueil</span>
        </Link>

        <header className="space-y-2 border-b border-[#10302B]/12 pb-6">
          <h1
            className="text-3xl font-bold text-[#10302B]"
            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
          >
            Mentions légales
          </h1>
          <p className="text-[17px] text-[#10302B]/75">
            Terrain Plus — Projet présenté au Hackathon CUBE 2026
          </p>
        </header>

        <section className="space-y-4">
          <h2
            className="text-xl font-bold text-[#10302B]"
            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
          >
            Porteurs du projet
          </h2>
          <p>
            Projet porté par Ndeye Amy Kambaye et Mouhamadou Alamine Ndiaye, Université Iba Der Thiam de Thiès (Sénégal).
          </p>
          <p>
            Contact :{' '}
            <a href="mailto:contact@terrainplus.sn" className="font-semibold text-[#C4540A] underline underline-offset-4">
              contact@terrainplus.sn
            </a>
          </p>
        </section>

        <section className="space-y-4">
          <h2
            className="text-xl font-bold text-[#10302B]"
            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
          >
            Nature du service
          </h2>
          <p>
            Terrain Plus facilite la mise en relation avec des soignants contrôlés (identité, diplôme et autorisation d’exercer) et l’organisation du suivi de reprise sportive.
          </p>
          <p>
            La plateforme ne fournit aucun diagnostic automatique et ne remplace pas un professionnel de santé. En cas d’urgence médicale au Sénégal, composez le 1515 ou le 18.
          </p>
        </section>
      </div>
    </div>
  );
}
