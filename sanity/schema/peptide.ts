import { defineField, defineType } from 'sanity'

export default defineType({
    name: 'peptide',
    title: 'Peptide Protocol',
    type: 'document',
    fields: [
        defineField({
            name: 'name',
            title: 'Name',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'name',
                maxLength: 96,
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'marketingTitle',
            title: 'Marketing Title',
            type: 'string',
            description: 'e.g., "The Metabolic Powerhouse"',
        }),
        defineField({
            name: 'category',
            title: 'Category',
            type: 'string',
            options: {
                list: [
                    { title: 'Shred & Metabolism', value: 'shred-metabolism' },
                    { title: 'Muscle & Physique', value: 'muscle-physique' },
                    { title: 'Recovery & Repair', value: 'recovery-repair' },
                    { title: 'Youth & Glow', value: 'youth-glow' },
                    { title: 'Brain & Sleep', value: 'brain-sleep' },
                    { title: 'The Bedroom', value: 'the-bedroom' },
                    { title: 'Research Basics', value: 'research-basics' },
                ],
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'fragilityTier',
            title: 'Fragility Tier',
            type: 'string',
            options: {
                list: [
                    { title: 'Tier 1: Robust (Travel Safe)', value: 'Tier 1' },
                    { title: 'Tier 2: Standard (Keep Cool)', value: 'Tier 2' },
                    { title: 'Tier 3: Fragile (Do Not Shake)', value: 'Tier 3' },
                ],
            },
            initialValue: 'Tier 2',
        }),
        defineField({
            name: 'formFactor',
            title: 'Form Factor',
            type: 'string',
            options: {
                list: [
                    { title: 'Injection', value: 'injection' },
                    { title: 'Oral Capsule', value: 'oral' },
                    { title: 'Topical Cream', value: 'topical' },
                ],
            },
            initialValue: 'injection',
        }),
        defineField({
            name: 'content',
            title: 'Educational Content',
            type: 'object',
            fields: [
                defineField({
                    name: 'theSkinny',
                    title: 'The Skinny (Summary)',
                    type: 'text',
                    rows: 3,
                    description: '2-sentence marketing summary.',
                }),
                defineField({
                    name: 'mechanism',
                    title: 'Mechanism of Action',
                    type: 'array',
                    of: [{ type: 'block' }],
                    description: 'How it works.',
                }),
                defineField({
                    name: 'protocol',
                    title: 'Research Protocol',
                    type: 'array',
                    of: [{ type: 'block' }],
                    description: 'Research dosage summary.',
                }),
            ],
        }),
        defineField({
            name: 'image',
            title: 'Product Image',
            type: 'image',
            options: {
                hotspot: true,
            },
        }),
    ],
})
