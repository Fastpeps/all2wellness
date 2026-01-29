import { createClient } from '@sanity/client';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
    token: process.env.SANITY_API_TOKEN,
    apiVersion: '2024-01-01',
    useCdn: false,
});

const products = [
    // 1. Shred & Metabolism
    {
        name: 'Tirzepatide',
        marketingTitle: 'The Dual Agonist Standard',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'The gold standard for metabolic research. Targets both GLP-1 and GIP receptors for enhanced efficacy.',
        }
    },
    {
        name: 'Retatrutide',
        marketingTitle: 'The Metabolic Powerhouse',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'The "Triple G" agonist (GLP-1, GIP, Glucagon). Current research suggests highest potency for lipid metabolism.',
        }
    },
    {
        name: 'Cagrilintide',
        marketingTitle: 'The Stomach Brake',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'A long-acting amylin analogue. Often researched in combination with GLP-1 agonists.',
        }
    },
    {
        name: 'AOD-9604',
        marketingTitle: 'The Fat Mobilizer',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 3', // Fragile chain
        formFactor: 'injection',
        content: {
            theSkinny: 'A modified fragment of HGH (177-191) specifically designed to target adipose tissue without glycemic effects.',
        }
    },
    {
        name: 'Tesofensine',
        marketingTitle: 'The Dopamine Modulator',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 1',
        formFactor: 'oral',
        content: {
            theSkinny: 'A serotonin-noradrenaline-dopamine reuptake inhibitor (SNDRI). Premier oral agent for metabolic research.',
        }
    },
    {
        name: '5-Amino-1MQ',
        marketingTitle: 'The NNMT Inhibitor',
        category: 'shred-metabolism',
        fragilityTier: 'Tier 1',
        formFactor: 'oral',
        content: {
            theSkinny: 'Small molecule inhibitor of NNMT. Research focuses on increasing cellular NAD+ and basal metabolic rate.',
        }
    },

    // 2. Muscle & Physique
    {
        name: 'Tesamorelin',
        marketingTitle: 'The Core Definer',
        category: 'muscle-physique',
        fragilityTier: 'Tier 3', // Very fragile
        formFactor: 'injection',
        content: {
            theSkinny: 'The most potent GHRH for visceral adipose reduction. Distinct clinical profile for abdominal definition.',
        }
    },
    {
        name: 'CJC-1295 + Ipamorelin',
        marketingTitle: 'The Synergistic Blend',
        category: 'muscle-physique',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'The classic "No-DAC" stack. Combines a GHRH and Ghrelin mimetic for a pulsatile, physiologic GH release.',
        }
    },
    {
        name: 'Sermorelin',
        marketingTitle: 'The Sleep Specialist',
        category: 'muscle-physique',
        fragilityTier: 'Tier 3',
        formFactor: 'injection',
        content: {
            theSkinny: 'One of the first bio-identical GHRH analogues. Known for improving REM sleep architecture.',
        }
    },
    {
        name: 'MK-677',
        marketingTitle: 'The Growth Signal',
        category: 'muscle-physique',
        fragilityTier: 'Tier 1',
        formFactor: 'oral',
        content: {
            theSkinny: 'Ibutamoren. A non-peptide ghrelin mimetic. Powerful, long-acting oral secretagogue.',
        }
    },
    {
        name: 'IGF-1 LR3',
        marketingTitle: 'The Insulin Mimetic',
        category: 'muscle-physique',
        fragilityTier: 'Tier 3',
        formFactor: 'injection',
        content: {
            theSkinny: 'Long R3 IGF-1. Significantly more potent and longer-lasting than endogenous IGF-1.',
        }
    },

    // 3. Recovery & Repair
    {
        name: 'KLOW 80 Blend',
        marketingTitle: 'Total Restoration',
        category: 'recovery-repair',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'A comprehensive blend of BPC-157, TB-500, GHK-Cu, and KPV. The ultimate systemic repair protocol.',
        }
    },
    {
        name: 'BPC-157',
        marketingTitle: 'The Body Protection Compound',
        category: 'recovery-repair',
        fragilityTier: 'Tier 1', // Surprisingly stable
        formFactor: 'injection',
        content: {
            theSkinny: 'Derived from gastric juice protein. Famous for connective tissue (tendon/ligament) angiogenesis.',
        }
    },
    {
        name: 'TB-500',
        marketingTitle: 'The Mobility Agent',
        category: 'recovery-repair',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'Synthetic Thymosin Beta-4. Promotes cell migration and actin polymerization for muscle recovery.',
        }
    },
    {
        name: 'KPV',
        marketingTitle: 'The Inflammation Cooler',
        category: 'recovery-repair',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'C-terminal fragment of alpha-MSH. Targeted mast cell stabilization and anti-inflammatory properties.',
        }
    },

    // 4. Youth & Glow
    {
        name: 'GLOW 70 Blend',
        marketingTitle: 'The Beauty Protocol',
        category: 'youth-glow',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'GHK-Cu, BPC-157, and TB-500. Designed for systemic collagen synthesis and skin elasticity.',
        }
    },
    {
        name: 'SNAP-8',
        marketingTitle: 'The Wrinkle Relaxer',
        category: 'youth-glow',
        fragilityTier: 'Tier 3',
        formFactor: 'topical',
        content: {
            theSkinny: 'An octapeptide that inhibits SNARE complex formation, similar to Botulinum toxin mechanism.',
        }
    },
    {
        name: 'GHK-Cu',
        marketingTitle: 'The Copper Peptide',
        category: 'youth-glow',
        fragilityTier: 'Tier 2',
        formFactor: 'topical',
        content: {
            theSkinny: 'The holy grail of skin remodeling. Up-regulates collagen IV and elastin while reducing photodamage.',
        }
    },
    {
        name: 'Epithalon',
        marketingTitle: 'The Telomere Extender',
        category: 'youth-glow',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'Pineal gland peptide. Research focuses on telomerase activation and circadian rhythm restoration.',
        }
    },
    {
        name: 'SS-31',
        marketingTitle: 'The Mitochondrial Shield',
        category: 'youth-glow',
        fragilityTier: 'Tier 3',
        formFactor: 'injection',
        content: {
            theSkinny: 'Mitochondrial targeted peptide. Scavenges ROS at the source, protecting inner mitochondrial membrane.',
        }
    },
    {
        name: 'MOTS-c',
        marketingTitle: 'The Exercise Mimetic',
        category: 'youth-glow',
        fragilityTier: 'Tier 3',
        formFactor: 'injection',
        content: {
            theSkinny: 'Mitochondrial-derived peptide. Regulates metabolic flexibility and insulin sensitivity.',
        }
    },

    // 5. Brain & Sleep
    {
        name: 'Semax',
        marketingTitle: 'The Focus Enhancer',
        category: 'brain-sleep',
        fragilityTier: 'Tier 2', // Keep cool
        formFactor: 'injection', // often nasal, but user list implied injection format logic or standard
        content: {
            theSkinny: 'Derived from ACTH. Increases BDNF expression. Researched for cognitive clarity and neuroprotection.',
        }
    },
    {
        name: 'Selank',
        marketingTitle: 'The Anxiolytic',
        category: 'brain-sleep',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'Regulates enkephalin degradation. Promotes calm focus without sedation.',
        }
    },
    {
        name: 'Dihexa',
        marketingTitle: 'The Synapse Builder',
        category: 'brain-sleep',
        fragilityTier: 'Tier 1',
        formFactor: 'topical', // Often transdermal
        content: {
            theSkinny: 'Angiotensin IV analogue. Several orders of magnitude more potent than BDNF for synaptogenesis.',
        }
    },
    {
        name: 'DSIP',
        marketingTitle: 'Deep Sleep',
        category: 'brain-sleep',
        fragilityTier: 'Tier 3',
        formFactor: 'injection',
        content: {
            theSkinny: 'Delta Sleep Inducing Peptide. Promotes deep, restorative delta-wave sleep cycles.',
        }
    },

    // 6. The Bedroom
    {
        name: 'PT-141',
        marketingTitle: 'The Libido Activator',
        category: 'the-bedroom',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'Bremelanotide. Acts on the central nervous system (melanocortin receptors) rather than vascular system.',
        }
    },
    {
        name: 'Melanotan II',
        marketingTitle: 'The Tanner',
        category: 'the-bedroom',
        fragilityTier: 'Tier 2',
        formFactor: 'injection',
        content: {
            theSkinny: 'Stimulates melanin production for tanning, with significant aphrodisiac side effects.',
        }
    }
];

async function seed() {
    console.log(`Starting seed for ${products.length} products...`);

    for (const p of products) {
        const doc = {
            _type: 'peptide',
            name: p.name,
            marketingTitle: p.marketingTitle,
            slug: { current: p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') },
            category: p.category,
            fragilityTier: p.fragilityTier,
            formFactor: p.formFactor,
            content: {
                theSkinny: p.content.theSkinny,
                mechanism: [
                    {
                        _type: 'block',
                        style: 'normal',
                        children: [{ _type: 'span', text: `Detailed mechanism of action for ${p.name} is currently under clinical review. This peptide typically acts via receptor agonism to produce downstream physiological effects.` }]
                    }
                ],
                protocol: [
                    {
                        _type: 'block',
                        style: 'normal',
                        children: [{ _type: 'span', text: `Standard research protocol involves reconstitution with bacteriostatic water. ${p.fragilityTier === 'Tier 3' ? 'HANDLE WITH CARE: Do not shake.' : ''}` }]
                    }
                ]
            }
        };

        try {
            // Check if exists
            const existing = await client.fetch(`*[_type == "peptide" && name == $name][0]`, { name: p.name });
            if (existing) {
                console.log(`Skipping ${p.name} (Already exists)`);
            } else {
                await client.create(doc);
                console.log(`Created ${p.name}`);
            }
        } catch (err) {
            console.error(`Failed to create ${p.name}:`, err.message);
        }
    }
    console.log('Seed complete!');
}

seed();
