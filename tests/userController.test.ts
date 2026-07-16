process.env.JWT_SECRET = "test-secret";
import request from 'supertest';
import app from '../src/app';

describe('User Controller', () =>{
    it ('POST /user/new with no data should reject missing fields', async () => {
        const response = await request(app).post('/user/new');
        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            ok:false,
            payload: "All fields are required"
        });
    });
});

/*
What to test first
newUser():
rejects invalid email
normalizes email
rejects duplicate email
rejects missing fields/password mismatch
login():
normalizes email lookup
rejects bad credentials
startup:
app fails when JWT_SECRET is missing (or at least guard that path)
When JWT middleware makes sense
after you have tests covering current auth behavior
when you want to protect routes and keep route logic clean
if the next feature is secure task routes or auth-required endpoints
*/

/*
You're right to be cautious — binding in the route is a quick fix, not the deepest refactor. Short explanation and 3 better, idiomatic fixes you can choose from.

Root cause

Your handlers call this.sendError, this.normalizeEmail, etc. When a method is passed unbound to Express, this becomes undefined and calling this.* throws, producing the 500. Binding in the route prevents that by forcing this to the controller instance.
Options (ordered by my recommendation)

Bind once in the controller constructor (recommended)
Binds methods in one place, keeps routes clean.
Example:
In userController.ts add:

class UserController {
  constructor() {
    this.newUser = this.newUser.bind(this);
    this.login = this.login.bind(this);
  }
  async newUser(...) { ... }
  async login(...) { ... }
}
export default new UserController();

Leave userRoute.ts as:

userRoute.post("/new", controller.newUser);
userRoute.post("/login", controller.login);

Use arrow methods / class fields (also good)
Arrow methods keep lexical this automatically.
Example:

class UserController {
  newUser = async (req: Request, res: Response) => { ... }
  login = async (req: Request, res: Response) => { ... }
}

No binding needed anywhere.
Export plain functions instead of a class (simple & explicit)
Make controller functions that import helpers directly; no this at all.
Example:

export const newUser = async (req: Request, res: Response) => { ... }
// routes: userRoute.post("/new", newUser)

Why these are better than binding in the route

Single place to manage method binding (constructor) or avoid this entirely (functions/arrow methods).
Cleaner route files and less chance of accidentally forgetting to bind.
Easier to reason about and test.
What I suggest

Use option (1) or (2). Both are idiomatic; (1) keeps the class shape, (2) is succinct and modern.
Tell me which one you prefer and I’ll update the controller (and revert the .bind in userRoute.ts) and run the tests.
*/