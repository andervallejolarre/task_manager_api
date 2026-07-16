function authMiddleware(req, res, next) {
  // check token
  // verify token
  // attach user
  // next()
}

/*What auth middleware is
Auth middleware is a small layer in your Express app that runs before a protected route executes. Its job is to check whether the request is coming from a valid authenticated user.

In your case, that usually means:

Read the token from the request header
Verify that the token is valid
Extract the user information from it
Attach that user to the request object
Let the route continue

What the middleware usually does
A basic middleware might:

reject requests that have no token
reject expired or invalid tokens
attach the decoded user to req.user
allow the request to continue if everything is valid
*/