import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNutrition } from '../features/customers/nutritionSlice';
import { fetchDietCategories } from '../features/customers/dietCategorySlice';
import { fetchDiets } from '../features/customers/dietSlice';
import { Card, Container, Row, Col, Form, Table } from 'react-bootstrap';
import GroupIcon from '@mui/icons-material/Group';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import CategoryIcon from '@mui/icons-material/Category';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import { fetchCustomers } from '../features/customers/customerSlice';
import { AppBar, Toolbar, Typography } from '@mui/material';
import '../styles/Dashboard.css';
import { adultBmi, selectMeals } from '../lib/planning';

const Dashboard = () => {
    const dispatch = useDispatch();
    const customers = useSelector((state) => state.customers.customers);
    const nutritionItems = useSelector((state) => state.nutrition.items);
    const dietCategories = useSelector((state) => state.dietCategories.categories);
    const diets = useSelector((state) => state.diets.diets);

    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [weightGoal, setWeightGoal] = useState(0);
    const [goalType, setGoalType] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const loadData = useCallback(async () => {
        setIsLoading(true); setLoadError('');
        const results = await Promise.allSettled([fetchNutrition, fetchDietCategories, fetchDiets, fetchCustomers].map(fetch => dispatch(fetch()).unwrap()));
        if (results.some(result => result.status === 'rejected')) setLoadError('Some workspace data could not be loaded. Please try again.');
        setIsLoading(false);
    }, [dispatch]);
    useEffect(() => { loadData(); }, [loadData]);
    const selectedCustomer = customers.find(customer => customer._id === selectedCustomerId);
    const bmi = adultBmi(selectedCustomer);
    const selectedCustomerBMI = bmi?.value ?? null;
    const bmiCategory = bmi?.category ?? '';
    const proteinNeeds = Number(selectedCustomer?.weight) > 0 ? (Number(selectedCustomer.weight) * 1.6).toFixed(1) : null;
    const calculateProteinNeeds = () => selectedCustomer && goalType ? (Number(selectedCustomer.weight) * (goalType === 'gain' ? 2.1 : 1.5)).toFixed(1) : null;
    const goalProtein = calculateProteinNeeds();
    const suggestedMeals = useMemo(() => {
        const category = dietCategories.find(cat => cat.name.toLowerCase() === 'maintenance');
        return selectMeals(diets.filter(diet => diet.category === category?._id), proteinNeeds);
    }, [dietCategories, diets, proteinNeeds]);
    const weightGoalMeals = useMemo(() => {
        if (!weightGoal || !goalType) return [];
        const category = dietCategories.find(cat => cat.name.toLowerCase() === (goalType === 'gain' ? 'weight gain' : 'weight loss'));
        return selectMeals(diets.filter(diet => diet.category === category?._id), goalProtein);
    }, [diets, dietCategories, weightGoal, goalType, goalProtein]);
    const countMealsByCategory = () => Object.fromEntries(dietCategories.map(category => [category.name, diets.filter(diet => diet.category === category._id).length]));
    const handleCustomerChange = event => setSelectedCustomerId(event.target.value);

    return (
        <Container className="dashboard-3d">
            {loadError && <div className="workspace-error" role="alert">{loadError} <button type="button" onClick={loadData}>Retry</button></div>}
            <div style={{ marginBottom: '20px' }}>
                <AppBar position="static">
                    <Toolbar>
                        <Typography variant="h5" color="inherit" sx={{
                            flexGrow: 1,
                            fontWeight: 'bold',
                            letterSpacing: '1px'
                        }}>
                            <i className="bi bi-house-fill me-2" /> Dashboard
                        </Typography>
                    </Toolbar>
                </AppBar>
            </div>

            {/* Stat Cards Row */}
            <Row className="g-3 mb-3">
                <Col xs={12} sm={6} md={3}>
                    <Card className="dash-stat-card">
                        <Card.Body className="text-center p-0">
                            <div className="dash-stat-icon dash-stat-icon--blue mx-auto">
                                <GroupIcon />
                            </div>
                            <div className="dash-stat-title">Customers</div>
                            <div className="dash-stat-value">{customers.length}</div>
                            <div className="dash-stat-desc">Manage your clients</div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <Card className="dash-stat-card">
                        <Card.Body className="text-center p-0">
                            <div className="dash-stat-icon dash-stat-icon--green mx-auto">
                                <RestaurantIcon />
                            </div>
                            <div className="dash-stat-title">Nutrition</div>
                            <div className="dash-stat-value">{nutritionItems.length}</div>
                            <div className="dash-stat-desc">Food items tracked</div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <Card className="dash-stat-card">
                        <Card.Body className="text-center p-0">
                            <div className="dash-stat-icon dash-stat-icon--orange mx-auto">
                                <CategoryIcon />
                            </div>
                            <div className="dash-stat-title">Diet Categories</div>
                            <div className="dash-stat-value">{dietCategories.length}</div>
                            <div className="dash-stat-desc">Active categories</div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <Card className="dash-stat-card">
                        <Card.Body className="text-center p-0">
                            <div className="dash-stat-icon dash-stat-icon--red mx-auto">
                                <FitnessCenterIcon />
                            </div>
                            <div className="dash-stat-title">Diet Plans</div>
                            <div className="dash-stat-value">{diets.length}</div>
                            <div className="dash-stat-desc">
                                {isLoading ? 'Loading...' :
                                    Object.entries(countMealsByCategory()).map(([category, count]) => (
                                        <span key={category} className="category-count">
                                            <span>{category}:</span> {count}
                                        </span>
                                    ))
                                }
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* BMI + Suggested Meals Row */}
            <Row className="g-3 mb-3">
                <Col xs={12} md={3}>
                    <Card className="dash-bmi-card h-100">
                        <Card.Body className="p-0">
                            <Card.Title>
                                <span style={{color: '#00D4FF', marginRight: '8px'}}>◉</span>
                                BMI Calculator
                            </Card.Title>
                            <Form.Select className="mb-3" value={selectedCustomerId} onChange={handleCustomerChange}
                                style={{background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#F1F5F9'}}>
                                <option value="">Select Customer</option>
                                {customers.map(customer => (
                                    <option key={customer._id} value={customer._id}>
                                        {customer.name}
                                    </option>
                                ))}
                            </Form.Select>

                            {selectedCustomerBMI !== null && (
                                <div>
                                    <div className="bmi-indicator">
                                        <div>
                                            <div className={`bmi-value bmi-value--${bmiCategory.toLowerCase().replaceAll(' ', '')}`}>
                                                {selectedCustomerBMI}
                                            </div>
                                            <div className={`bmi-category`} style={{color: '#94A3B8'}}>
                                                {bmiCategory}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bmi-bar">
                                        <div className={`bmi-bar__fill bmi-bar__fill--${bmiCategory.toLowerCase().replace(' ', '')}`} />
                                    </div>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} md={9}>
                    <Card className="dash-meals-card h-100">
                        <Card.Body className="p-0">
                            <Card.Title>
                                <span style={{color: '#00FF87', marginRight: '8px'}}>◉</span>
                                Suggested Meals
                            </Card.Title>
                            {proteinNeeds !== null && (
                                <div className="protein-needs">
                                    Planning estimate: {proteinNeeds}g
                                </div>
                            )}
                            <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                                <Table hover responsive className="mb-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Meal Type</th>
                                            <th>Food Item</th>
                                            <th>Protein (g)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {suggestedMeals.length > 0 ? (
                                            suggestedMeals.map((meal, index) => (
                                                <tr key={meal._id}>
                                                    <td>{index + 1}</td>
                                                    <td>
                                                        <span className={`meal-type-badge meal-type-badge--${meal.mealType?.toLowerCase()}`}>
                                                            {meal.mealType}
                                                        </span>
                                                    </td>
                                                    <td>{meal.foodItem}</td>
                                                    <td style={{color: '#00FF87', fontWeight: 600}}>{meal.protein}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center" style={{color: '#64748B'}}>
                                                    Select a customer to see suggested meals
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Weight Goal + Weight Goal Meals Row */}
            <Row className="g-3 mb-3">
                <Col xs={12} md={3}>
                    <Card className="dash-weight-card h-100">
                        <Card.Body className="p-0">
                            <Card.Title>
                                <span style={{color: '#A855F7', marginRight: '8px'}}>◉</span>
                                Weight Goal
                            </Card.Title>
                            <Form.Select className="mb-3" value={weightGoal} onChange={(event) => setWeightGoal(parseFloat(event.target.value))}
                                style={{background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#F1F5F9'}}>
                                <option value="0">Select Weight Goal</option>
                                <option value="1">1 kg</option>
                                <option value="2">2 kg</option>
                                <option value="3">3 kg</option>
                                <option value="4">4 kg</option>
                                <option value="5">5 kg</option>
                            </Form.Select>

                            <Form.Select className="mb-3" value={goalType} onChange={(event) => setGoalType(event.target.value)}
                                style={{background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#F1F5F9'}}>
                                <option value="">Select Goal Type</option>
                                <option value="gain">Weight Gain</option>
                                <option value="loss">Weight Loss</option>
                            </Form.Select>

                            {weightGoal > 0 && goalType && (
                                <div className="weight-target">
                                    <div>
                                        <div className={`weight-target__value weight-target__value--${goalType}`}>
                                            {goalType === 'gain' ? '+' : '-'}{weightGoal} kg
                                        </div>
                                        <div className="weight-target__label">{goalType === 'gain' ? 'Weight Gain' : 'Weight Loss'}</div>
                                        <div className="weight-target__time">
                                            Review the target with your customer
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} md={9}>
                    <Card className="dash-meals-card h-100">
                        <Card.Body className="p-0">
                            <Card.Title>
                                <span style={{color: '#FF6B35', marginRight: '8px'}}>◉</span>
                                Meals Based on Weight Goal
                            </Card.Title>
                            <div className="protein-needs">
                                Planning protein estimate: {calculateProteinNeeds() || '—'}g
                            </div>
                            <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                                <Table hover responsive className="mb-0">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Meal Type</th>
                                            <th>Food Item</th>
                                            <th>Protein (g)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {weightGoalMeals.length > 0 ? (
                                            weightGoalMeals.map((meal, index) => (
                                                <tr key={meal._id}>
                                                    <td>{index + 1}</td>
                                                    <td>
                                                        <span className={`meal-type-badge meal-type-badge--${meal.mealType?.toLowerCase()}`}>
                                                            {meal.mealType}
                                                        </span>
                                                    </td>
                                                    <td>{meal.foodItem}</td>
                                                    <td style={{color: '#00FF87', fontWeight: 600}}>{meal.protein}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center" style={{color: '#64748B'}}>
                                                    Set a weight goal to see meal suggestions
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Dashboard;