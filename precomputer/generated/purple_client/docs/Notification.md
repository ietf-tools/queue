
# Notification

In-app notification, with a per-request unread flag from the read watermark.

## Properties

Name | Type
------------ | -------------
`id` | number
`eventType` | [EventTypeEnum](EventTypeEnum.md)
`draftName` | string
`message` | string
`created` | Date
`unread` | boolean

## Example

```typescript
import type { Notification } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "eventType": null,
  "draftName": null,
  "message": null,
  "created": null,
  "unread": null,
} satisfies Notification

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as Notification
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


