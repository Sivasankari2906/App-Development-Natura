import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CareTasks from './CareTasks';
import * as plantService from '../../services/plantService';
import * as careService from '../../services/careScheduleService';

jest.mock('../../services/plantService');
jest.mock('../../services/careScheduleService');

const stats = { total: 5, pending: 3, completed: 2, overdue: 0, completionRate: 40 };

beforeEach(() => {
  plantService.getPlants.mockResolvedValue({ data: [{ id: 1, nickname: 'Monstera' }, { id: 2, nickname: 'Basil' }] });
  careService.getCareStatistics.mockResolvedValue({ data: stats });
  careService.getCareTasks.mockResolvedValue({
    data: [{ id: 9, taskType: 'WATERING', status: 'PENDING', priority: 'HIGH', notes: 'Water Basil', scheduledDate: '2030-01-01T09:00:00' }],
  });
});

test('without a plant shows the selector and the statistics line', async () => {
  render(<CareTasks plantId={null} />);
  expect(screen.getByText('Select a plant to see its care tasks.')).toBeInTheDocument();
  expect(await screen.findByRole('option', { name: 'Basil' })).toBeInTheDocument();
  expect(await screen.findByTestId('care-stats')).toHaveTextContent('5 tasks');
  expect(careService.getCareTasks).not.toHaveBeenCalled();
});

test('choosing a plant loads that plant\'s tasks', async () => {
  render(<CareTasks plantId={null} />);
  await screen.findByRole('option', { name: 'Basil' });
  fireEvent.change(screen.getByLabelText('Plant'), { target: { value: '2' } });
  expect(await screen.findByText('Water Basil')).toBeInTheDocument();
  await waitFor(() => expect(careService.getCareTasks).toHaveBeenCalledWith(2));
});
