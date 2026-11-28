import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const CoffeeVotes: CollectionConfig = {
  slug: 'coffee-votes',
  admin: {
    group: 'Coffee Rating',
    useAsTitle: 'id',
    defaultColumns: ['coffee', 'createdAt'],
  },
  access: {
    create: () => true,
    delete: isPayloadAdmin,
    read: isPayloadAdmin,
    update: () => false,
  },
  fields: [
    {
      name: 'coffee',
      type: 'relationship',
      relationTo: 'coffees',
      required: true,
      index: true,
    },
  ],
}
