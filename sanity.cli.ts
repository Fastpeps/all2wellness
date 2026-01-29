import { defineCliConfig } from 'sanity/cli'

// This file is used by the Sanity CLI to communicate with the Sanity API
// It needs to know the project ID and dataset

export default defineCliConfig({
    api: {
        projectId: 'pop3a7sw',
        dataset: 'production'
    }
})
