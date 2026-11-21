import { describe, expect, it } from "vitest";
import { createProductPlan, type PlanningProvider } from "./planner.js";
const valid = {
 schemaVersion:1, productName:"Project Desk", executiveSummary:"A project tracker for small teams.", problemStatement:"Teams need one place to coordinate work.",
 targetUsers:[{name:"Manager",description:"Coordinates team delivery."}], features:[{id:"manage-projects",name:"Manage projects",description:"Create and update projects.",priority:"must-have",rationale:"Core workflow."}],
 workflows:[{name:"Create project",actor:"Manager",steps:["Enter project details","Save project"],outcome:"Project is available to the team."}], dataEntities:[{name:"Project",purpose:"Groups work.",fields:["name","description"]}], nonFunctionalRequirements:["Protect private project data."], acceptanceCriteria:["A manager can create a project."], assumptions:[],openQuestions:[],
 manifest:{manifestVersion:2,product:{name:"Project Desk",slug:"project-desk",description:"Project and task management"},profile:"web",platforms:{web:{enabled:true,framework:"nextjs"},mobile:{enabled:false}},template:{id:"web-saas",version:"0.1.0"},modules:[{id:"auth",version:"0.1.0"}],backend:{mode:"nextjs",framework:"nextjs"},database:{provider:"postgresql",orm:"drizzle"},deployment:{visibility:"public",target:"cloud",web:"cloud-app",database:"managed-postgresql"}}
};
class StubProvider implements PlanningProvider { constructor(private readonly value:string){} async generate(){return this.value;} }
describe("createProductPlan",()=>{
 it("returns a validated specification and manifest",async()=>{const r=await createProductPlan("Build a project management app for a small team.",new StubProvider(JSON.stringify(valid)));expect(r.manifest.template.id).toBe("web-saas");expect(r.specification.features).toHaveLength(1);});
 it("rejects malformed JSON",async()=>{await expect(createProductPlan("Build a useful project management app.",new StubProvider("not json"))).rejects.toThrow("invalid JSON");});
 it("rejects unsupported catalog entries",async()=>{const v={...valid,manifest:{...valid.manifest,template:{id:"unknown",version:"9.9.9"}}};await expect(createProductPlan("Build a project management app for a small team.",new StubProvider(JSON.stringify(v)))).rejects.toThrow("Unknown template");});
 it("rejects unknown modules and unsupported module versions",async()=>{const unknown={...valid,manifest:{...valid.manifest,modules:[{id:"not-a-module",version:"0.1.0"}]}};await expect(createProductPlan("Build a project management app for a small team.",new StubProvider(JSON.stringify(unknown)))).rejects.toThrow("Unknown module");const version={...valid,manifest:{...valid.manifest,modules:[{id:"auth",version:"9.9.9"}]}};await expect(createProductPlan("Build a project management app for a small team.",new StubProvider(JSON.stringify(version)))).rejects.toThrow("Unsupported module version");});
 it("rejects mismatched product names",async()=>{const v={...valid,productName:"Other Name"};await expect(createProductPlan("Build a project management app for a small team.",new StubProvider(JSON.stringify(v)))).rejects.toThrow("must match");});
 it("rejects too-short briefs",async()=>{await expect(createProductPlan("app",new StubProvider("{}"))).rejects.toThrow("at least 20");});
});
