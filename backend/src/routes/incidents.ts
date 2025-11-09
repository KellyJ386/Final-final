import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { AppError } from '../middleware/errorHandler';
import { CreateIncidentRequest } from '@ice-rink/shared';

const router = Router();

// Create new incident
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const incidentData = req.body as CreateIncidentRequest;

    // Verify user belongs to organization
    if (req.user?.organization_id !== incidentData.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('incidents')
      .insert({
        ...incidentData,
        status: 'open',
        injured_party_age: incidentData.injured_party_age
          ? parseInt(incidentData.injured_party_age)
          : null,
      })
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// Get all incidents for organization
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { organizationId, status, sort = 'incident_datetime:desc' } = req.query;

    if (req.user?.organization_id !== organizationId) {
      throw new AppError('Unauthorized', 403);
    }

    const [sortField, sortOrder] = (sort as string).split(':');

    let query = supabase
      .from('incidents')
      .select(`
        *,
        users!incidents_reported_by_fkey(full_name)
      `)
      .eq('organization_id', organizationId)
      .order(sortField, { ascending: sortOrder === 'asc' });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw new AppError(error.message, 400);

    const transformedData = data?.map((item: any) => ({
      ...item,
      reported_by_name: item.users?.full_name || 'Unknown',
      users: undefined,
    }));

    res.json({ data: transformedData });
  } catch (error) {
    next(error);
  }
});

// Get single incident
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('incidents')
      .select(`
        *,
        users!incidents_reported_by_fkey(full_name)
      `)
      .eq('id', id)
      .single();

    if (error) throw new AppError(error.message, 404);

    if (data.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const transformedData = {
      ...data,
      reported_by_name: data.users?.full_name || 'Unknown',
      users: undefined,
    };

    res.json(transformedData);
  } catch (error) {
    next(error);
  }
});

// Update incident
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Verify ownership
    const { data: existing } = await supabase
      .from('incidents')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('incidents')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Update incident status
router.patch('/:id/status', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Verify ownership
    const { data: existing } = await supabase
      .from('incidents')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('incidents')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Upload photo to incident
router.post('/:id/photos', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    // Photo upload logic would go here
    // For now, return placeholder
    res.json({ message: 'Photo upload endpoint - to be implemented with Supabase Storage' });
  } catch (error) {
    next(error);
  }
});

export default router;
