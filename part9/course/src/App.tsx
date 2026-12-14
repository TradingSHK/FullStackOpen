const App = () => {
  
  interface HeaderProps {
    name: string;
  }

  const Header = (props: HeaderProps) => {
    return <h1>{props.name}</h1>
  }

  const Part = ({coursePart} : {coursePart: CoursePart}) => {
      switch (coursePart.kind) {
        case "basic":
          return (
            <div>
              <p><b>{coursePart.name} {coursePart.exerciseCount}</b></p>
              <p><i>{coursePart.description}</i></p>
            </div>
          )
        case "background":
          return (
            <div>
              <p><b>{coursePart.name} {coursePart.exerciseCount}</b></p>
              <p><i>{coursePart.description}</i></p>
              <p><i>{coursePart.backgroundMaterial}</i></p>
            </div>
          )
        case "group":
          return (
            <div>
              <p><b>{coursePart.name} {coursePart.exerciseCount}</b></p>
              <p><i>project exercises {coursePart.groupProjectCount}</i></p>
            </div>
          )
        case "special":
          return (
            <div>
              <p><b>{coursePart.name} {coursePart.exerciseCount}</b></p>
              <p><i>{coursePart.description}</i></p>
              <p><i>required skills {coursePart.requirements.join(", ")}</i></p>
            </div>
          )
        default:
          throw new Error(`Unhandled discriminated union member ${JSON.stringify(coursePart)}`)
      }
  };

  const Content = ({courseParts}: CourseParts) => {
    return (
      <div>
        {courseParts.map((part: CoursePart) => {
          return (
            <Part coursePart={part}/>
          )
        })}
      </div>
    )
  }

  interface totalExercises {
    exercises: number;
  }

  const Total = (props: totalExercises) => {
    return (
      <h3>Number of exercises {props.exercises}</h3>
    )
  }

  const courseName = "Half Stack application development";
  
  interface CoursePartBase {
  name: string;
  exerciseCount: number;
  }

  interface CoursePartDesc extends CoursePartBase {
    description: string;
  }

  interface CoursePartBasic extends CoursePartDesc {
    kind: "basic"
  }

  interface CoursePartGroup extends CoursePartBase {
    groupProjectCount: number;
    kind: "group"
  }

  interface CoursePartBackground extends CoursePartDesc {
    backgroundMaterial: string;
    kind: "background"
  }

  interface CoursePartSpecial extends CoursePartDesc {
    requirements: string[];
    kind: "special";
  }

  type CoursePart = CoursePartBasic | CoursePartGroup | CoursePartBackground | CoursePartSpecial;

  interface CourseParts {
    courseParts: CoursePart[];
  }

  const courseParts: CoursePart[] = [
    {
      name: "Fundamentals",
      exerciseCount: 10,
      description: "This is an awesome course part",
      kind: "basic"
    },
    {
      name: "Using props to pass data",
      exerciseCount: 7,
      groupProjectCount: 3,
      kind: "group"
    },
    {
      name: "Basics of type Narrowing",
      exerciseCount: 7,
      description: "How to go from unknown to string",
      kind: "basic"
    },
    {
      name: "Deeper type usage",
      exerciseCount: 14,
      description: "Confusing description",
      backgroundMaterial: "https://type-level-typescript.com/template-literal-types",
      kind: "background"
    },
    {
      name: "TypeScript in frontend",
      exerciseCount: 10,
      description: "a hard part",
      kind: "basic",
    },
    {
      name: "Backend development",
      exerciseCount: 21,
      description: "Typing the backend",
      requirements: ["nodejs", "jest"],
      kind: "special"
    }
  ];

  const totalExercises = courseParts.reduce((sum, part) => sum + part.exerciseCount, 0);

  return (
    <div>
      <Header name={courseName}/>
      <Content courseParts={courseParts}/>
      <Total exercises={totalExercises}/>
    </div>
  );
};

export default App;