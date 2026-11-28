import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const Coffees: CollectionConfig = {
  slug: 'coffees',
  admin: {
    group: 'Coffee Rating',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'voteCount', 'updatedAt'],
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: () => true,
    update: isPayloadAdmin,
  },
  endpoints: [
    {
      path: '/:id/vote',
      method: 'post',
      handler: async (req) => {
        const routeID = req.routeParams?.id
        const id = Array.isArray(routeID) ? routeID[0] : routeID

        if ((typeof id !== 'string' && typeof id !== 'number') || String(id).length === 0) {
          return Response.json({ error: 'A valid coffee ID is required.' }, { status: 400 })
        }

        const coffeeID = String(id)

        try {
          await req.payload.findByID({
            collection: 'coffees',
            id: coffeeID,
            overrideAccess: false,
            req,
            depth: 0,
          })
        } catch {
          return Response.json({ error: 'Coffee not found.' }, { status: 404 })
        }

        try {
          await req.payload.create({
            collection: 'coffee-votes',
            data: { coffee: coffeeID },
            overrideAccess: false,
            req,
          })

          const { totalDocs: voteCount } = await req.payload.count({
            collection: 'coffee-votes',
            overrideAccess: true,
            req,
            where: {
              coffee: {
                equals: coffeeID,
              },
            },
          })

          return Response.json({
            coffeeId: coffeeID,
            message: 'Your vote has been counted.',
            voteCount,
          })
        } catch {
          return Response.json(
            { error: 'We could not save your vote. Please try again.' },
            { status: 500 },
          )
        }
      },
    },
  ],
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Hot', value: 'hot' },
        { label: 'Cold', value: 'cold' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'voteCount',
      type: 'number',
      virtual: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
      hooks: {
        afterRead: [
          async ({ req, data }) => {
            const coffeeID = data?.id
            if (coffeeID === undefined) return 0

            const { totalDocs } = await req.payload.count({
              collection: 'coffee-votes',
              overrideAccess: true,
              req,
              where: {
                coffee: {
                  equals: coffeeID,
                },
              },
            })

            return totalDocs
          },
        ],
      },
    },
  ],
}
