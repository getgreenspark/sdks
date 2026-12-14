## 2.1.0

Add the turtles impact type.

1. Update create/create_impact: the Project dropdowns list the two Sea Turtle Conservancy turtles projects, Tortuguero in Costa Rica (the turtles default) and Soropta Beach in Panama. One is one turtle hatchling.

## 2.0.1

Improve connecting a Greenspark account.

## 2.0.0

Choose the project each impact goes to.

1. Update create/create_impact: the six impact amounts are replaced by five Project and Project Amount pairs. Each Project dropdown lists every Greenspark project, with each type's default project marked "(default)", so one step can send impact to several projects, including several of the same type with different amounts. Project 1 and its amount are required; a later pair with only one of its two fields filled fails when the step runs.
2. Fix create/create_impact: the post-action email fields no longer report an error when the email is turned off.
3. Update create/create_impact: an error from the Greenspark API now includes the API's message, such as which field is invalid.

Zaps built on version 1 keep working on version 1. To choose projects, add the Create Impact step again on version 2: the old amount fields do not carry over.
