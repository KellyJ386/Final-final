import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// ===== TEMPLATES =====

// Get all templates for organization
router.get('/templates', async (req: AuthRequest, res, next) => {
  try {
    const { organizationId } = req.query;

    if (req.user?.organization_id !== organizationId) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('checklist_templates')
      .select('*')
      .eq('organization_id', organizationId)
      .order('name');

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Create template
router.post('/templates', async (req: AuthRequest, res, next) => {
  try {
    const { organization_id, name, type, description, items } = req.body;

    if (req.user?.organization_id !== organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('checklist_templates')
      .insert({
        organization_id,
        name,
        type,
        description,
        items,
      })
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// Update template
router.put('/templates/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, description, items } = req.body;

    // Verify ownership
    const { data: existing } = await supabase
      .from('checklist_templates')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('checklist_templates')
      .update({ name, type, description, items })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Delete template
router.delete('/templates/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const { data: existing } = await supabase
      .from('checklist_templates')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { error } = await supabase
      .from('checklist_templates')
      .delete()
      .eq('id', id);

    if (error) throw new AppError(error.message, 400);

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ===== EXECUTIONS =====

// Get all checklist executions
router.get('/executions', async (req: AuthRequest, res, next) => {
  try {
    const { organizationId, status, limit = 20, sort = 'started_at:desc' } = req.query;

    if (req.user?.organization_id !== organizationId) {
      throw new AppError('Unauthorized', 403);
    }

    const [sortField, sortOrder] = (sort as string).split(':');

    let query = supabase
      .from('checklist_executions')
      .select(`
        *,
        checklist_templates!checklist_executions_template_id_fkey(name, type),
        users!checklist_executions_started_by_fkey(full_name)
      `)
      .eq('organization_id', organizationId)
      .order(sortField, { ascending: sortOrder === 'asc' })
      .limit(Number(limit));

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw new AppError(error.message, 400);

    // Transform data
    const transformedData = data?.map((item: any) => {
      const completedItems = item.items?.filter((i: any) => i.completed).length || 0;
      const totalItems = item.items?.length || 0;

      return {
        ...item,
        template_name: item.checklist_templates?.name || 'Unknown Template',
        template_type: item.checklist_templates?.type,
        started_by_name: item.users?.full_name || 'Unknown',
        completion_percentage: totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0,
        checklist_templates: undefined,
        users: undefined,
      };
    });

    res.json({ data: transformedData });
  } catch (error) {
    next(error);
  }
});

// Get single execution
router.get('/executions/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('checklist_executions')
      .select(`
        *,
        checklist_templates!checklist_executions_template_id_fkey(name, description, type),
        users!checklist_executions_started_by_fkey(full_name)
      `)
      .eq('id', id)
      .single();

    if (error) throw new AppError(error.message, 404);

    if (data.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const transformedData = {
      ...data,
      template_name: data.checklist_templates?.name || 'Unknown Template',
      template_description: data.checklist_templates?.description,
      template_type: data.checklist_templates?.type,
      started_by_name: data.users?.full_name || 'Unknown',
      checklist_templates: undefined,
      users: undefined,
    };

    res.json(transformedData);
  } catch (error) {
    next(error);
  }
});

// Create execution (start checklist)
router.post('/executions', async (req: AuthRequest, res, next) => {
  try {
    const { organization_id, template_id, started_by } = req.body;

    if (req.user?.organization_id !== organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    // Get template to copy items
    const { data: template, error: templateError } = await supabase
      .from('checklist_templates')
      .select('items')
      .eq('id', template_id)
      .single();

    if (templateError) throw new AppError('Template not found', 404);

    // Create execution with items from template
    const executionItems = template.items.map((item: any) => ({
      ...item,
      completed: false,
      notes: null,
      photo_url: null,
    }));

    const { data, error } = await supabase
      .from('checklist_executions')
      .insert({
        organization_id,
        template_id,
        started_by,
        status: 'in_progress',
        started_at: new Date().toISOString(),
        items: executionItems,
      })
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// Update execution
router.put('/executions/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { items } = req.body;

    // Verify ownership
    const { data: existing } = await supabase
      .from('checklist_executions')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('checklist_executions')
      .update({ items })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Complete execution
router.post('/executions/:id/complete', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { signature } = req.body;

    // Verify ownership
    const { data: existing } = await supabase
      .from('checklist_executions')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('checklist_executions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        signature,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
