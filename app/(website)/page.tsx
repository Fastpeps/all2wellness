import React from 'react';
import Header from '@/components/layout/header';
import Hero from '@/components/ui/hero';
import { client } from '@/sanity/client';
import { CatalogGrid } from '@/components/catalog/catalog-grid';
import { Peptide } from '@/types/peptide';

// Fetch all peptides for client-side filtering
async function getPeptides(): Promise<Peptide[]> {
  try {
    return await client.fetch(`
      *[_type == "peptide"] | order(name asc) {
        name,
        slug,
        marketingTitle,
        category,
        fragilityTier,
        formFactor,
        content { theSkinny }
      }
    `);
  } catch (e) {
    console.warn("Failed to fetch peptides", e);
    return [];
  }
}

export const dynamic = 'force-dynamic';

export default async function Home() {
  const peptides = await getPeptides();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-off-white">
        <Hero />
        <CatalogGrid peptides={peptides} />
      </main>
    </>
  );
}
