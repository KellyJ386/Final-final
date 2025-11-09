# Contributing to Ice Rink Management Platform

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Follow the setup guide** in `docs/SETUP_GUIDE.md`
4. **Create a branch** for your changes

## Development Workflow

### Branch Naming

Use descriptive branch names:
- `feature/ice-depth-charts` - New features
- `fix/incident-photo-upload` - Bug fixes
- `docs/api-documentation` - Documentation updates
- `refactor/auth-middleware` - Code refactoring

### Making Changes

1. Make your changes in your feature branch
2. Write clean, self-documenting code
3. Follow the existing code style
4. Add comments for complex logic
5. Update documentation as needed

### Code Style

We use Prettier for code formatting and ESLint for linting.

**Format your code:**
```bash
npm run format
```

**Lint your code:**
```bash
npm run lint
```

**Type check:**
```bash
npm run type-check
```

### Commit Messages

Write clear, descriptive commit messages:

```
feat: Add ice depth heat map visualization
fix: Resolve incident photo upload issue
docs: Update API documentation for checklists
refactor: Simplify auth middleware logic
```

Use conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

### Testing

Before submitting a pull request:

1. Test all affected functionality
2. Test in different roles (admin, technician, etc.)
3. Verify mobile responsiveness
4. Check browser console for errors
5. Test with actual Supabase instance

## Pull Request Process

1. **Update your branch** with latest main:
   ```bash
   git checkout main
   git pull upstream main
   git checkout your-branch
   git rebase main
   ```

2. **Push your changes:**
   ```bash
   git push origin your-branch
   ```

3. **Create a Pull Request** on GitHub with:
   - Clear title describing the change
   - Detailed description of what was changed and why
   - Screenshots for UI changes
   - Reference any related issues

4. **Address review feedback** promptly

5. **Squash commits** if requested before merging

## Code Review Guidelines

When reviewing pull requests:

- Be respectful and constructive
- Test the changes locally
- Check for security issues
- Verify database migrations are safe
- Ensure no breaking changes without migration plan
- Confirm documentation is updated

## Database Changes

If your change requires database schema modifications:

1. Create a new migration file in `supabase/migrations/`
2. Name it sequentially: `003_your_change_name.sql`
3. Include both up and down migrations
4. Test the migration on a fresh database
5. Document any manual steps required

## Adding New Features

For substantial new features:

1. **Open an issue** first to discuss the feature
2. **Get approval** from maintainers
3. **Update documentation**:
   - Update relevant docs in `/docs`
   - Add API documentation if needed
   - Update README if necessary
4. **Consider backward compatibility**
5. **Add appropriate error handling**

## Security

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. Email the maintainers directly
3. Provide details about the vulnerability
4. Allow time for a fix before public disclosure

## Module-Specific Guidelines

### Frontend (React/TypeScript)

- Use functional components with hooks
- Implement proper error boundaries
- Use React Query for server state
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use TypeScript strictly (avoid `any`)

### Backend (Node.js/Express)

- Follow RESTful conventions
- Implement proper error handling
- Use async/await consistently
- Validate all user input
- Log important operations
- Include JSDoc comments for complex functions

### Database (Supabase/PostgreSQL)

- Always use row-level security
- Create indexes for frequently queried columns
- Use transactions for multi-step operations
- Avoid N+1 queries
- Test RLS policies thoroughly

## Documentation

Good documentation is crucial:

- Update README.md for major changes
- Keep API.md current with endpoint changes
- Update SETUP_GUIDE.md if setup process changes
- Add inline code comments for complex logic
- Include examples in documentation

## Questions?

If you have questions:

1. Check existing documentation
2. Search existing issues
3. Ask in pull request comments
4. Open a new issue for discussion

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (see LICENSE file).

## Recognition

Contributors will be recognized in:
- GitHub contributors page
- Release notes for significant contributions
- README.md for major features

Thank you for contributing! 🎉
