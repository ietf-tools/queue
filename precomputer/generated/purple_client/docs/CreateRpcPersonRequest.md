
# CreateRpcPersonRequest

Create an RpcPerson, linking the datatracker account by its login email.

## Properties

Name | Type
------------ | -------------
`datatrackerEmail` | string
`hoursPerWeek` | number
`roles` | Array&lt;string&gt;
`manager` | number
`isActive` | boolean

## Example

```typescript
import type { CreateRpcPersonRequest } from ''

// TODO: Update the object below with actual values
const example = {
  "datatrackerEmail": null,
  "hoursPerWeek": null,
  "roles": null,
  "manager": null,
  "isActive": null,
} satisfies CreateRpcPersonRequest

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as CreateRpcPersonRequest
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


