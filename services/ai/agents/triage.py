"""
Triage Agent for Khanect AI Service

Agent for medical triage - classifies urgency and recommends routing.

Safety constraints:
- NEVER provides diagnosis
- ALWAYS recommends professional consultation
- Routes to appropriate care level
"""

import re
from typing import Any, Dict, List, Optional

import structlog

from app.config import get_settings
from agents.base import BaseAgent, ReadOnlyAgent, AgentContext, AgentResponse, RiskLevel
from models.schemas import UserRole
from runtime.agent_runtime import AgentRuntime
from tools.registry import registry

logger = structlog.get_logger()


class TriageAgent(ReadOnlyAgent):
    """
    Agent for medical triage - classifies urgency and recommends routing.
    
    Safety constraints:
    - NEVER provides diagnosis
    - ALWAYS recommends professional consultation
    - Routes to appropriate care level
    """
    
    AGENT_NAME = "triage_agent"
    SAFETY_LEVEL = "strict"
    
    # Urgency classification levels
    URGENCY_LEVELS = ["emergency", "urgent", "routine", "self_care"]
    
    # Emergency symptoms - requires immediate ER visit
    EMERGENCY_SYMPTOMS = [
        "chest pain", "heart attack", "stroke", "severe bleeding", "unconscious",
        "not breathing", "difficulty breathing", "severe chest pain", "seizure",
        "severe allergic reaction", "anaphylaxis", "poisoning", "overdose",
        "severe burn", "major trauma", "head injury", "neck injury", "spinal injury",
        "suicidal", "homicidal", "psychosis", "severe dehydration",
        "severe abdominal pain", "sudden vision loss", "sudden weakness",
        "slurred speech", "facial droop", "one-sided weakness", "numbness",
        "blue lips", "blue fingers", "cold clammy skin", "severe headache",
        "thunderclap headache", "stiff neck with fever",
    ]
    
    # Urgent symptoms - needs same-day care but not ER
    URGENT_SYMPTOMS = [
        "high fever", "persistent fever", "severe sore throat", "ear pain",
        "eye pain", "vision changes", "urinary pain", "abdominal pain",
        "back pain", "joint swelling", "minor burns", "cuts needing stitches",
        "sprains", "fractures", "dehydration", "vomiting", "diarrhea",
        "persistent cough", "wheezing", "asthma attack", "skin rash",
        "animal bite", "insect bite", "minor allergic reaction",
        "medication side effects", "worsening chronic condition",
        "pregnancy complications", "decreased fetal movement",
    ]
    
    # Self-care symptoms - can manage at home
    SELF_CARE_SYMPTOMS = [
        "mild cold", "runny nose", "sneezing", "mild cough", "sore throat",
        "mild headache", "muscle aches", "mild fever", "mild nausea",
        "minor cut", "scrapes", "bruises", "mild sunburn", "chapped lips",
        "dry skin", "minor rash", "allergies", "hay fever", "indigestion",
        "heartburn", "constipation", "mild diarrhea", "insomnia", "stress",
        "mild anxiety", "menstrual cramps", "minor back strain",
    ]
    
    # Department routing mapping
    DEPARTMENT_ROUTING = {
        "chest pain": "emergency",
        "heart": "cardiology",
        "cardiac": "cardiology",
        "breathing": "pulmonology",
        "lung": "pulmonology",
        "asthma": "pulmonology",
        "skin": "dermatology",
        "rash": "dermatology",
        "eye": "ophthalmology",
        "vision": "ophthalmology",
        "ear": "ent",
        "hearing": "ent",
        "nose": "ent",
        "throat": "ent",
        "bone": "orthopedics",
        "joint": "orthopedics",
        "fracture": "orthopedics",
        "sprain": "orthopedics",
        "back pain": "orthopedics",
        "brain": "neurology",
        "headache": "neurology",
        "migraine": "neurology",
        "seizure": "neurology",
        "mental": "psychiatry",
        "depression": "psychiatry",
        "anxiety": "psychiatry",
        "pregnancy": "obgyn",
        "gynecology": "obgyn",
        "urinary": "urology",
        "kidney": "nephrology",
        "stomach": "gastroenterology",
        "digestion": "gastroenterology",
        "diabetes": "endocrinology",
        "thyroid": "endocrinology",
        "child": "pediatrics",
        "baby": "pediatrics",
        "elderly": "geriatrics",
        "cancer": "oncology",
        "tumor": "oncology",
        "infection": "infectious_disease",
        "fever": "general_medicine",
        "checkup": "general_medicine",
        "physical": "general_medicine",
        "vaccination": "general_medicine",
        "immunization": "general_medicine",
        "dental": "dentistry",
        "tooth": "dentistry",
    }
    
    def __init__(self, tenant_context: Dict[str, Any]):
        """Initialize the triage agent."""
        context = AgentContext(
            tenant_id=tenant_context.get("id", "unknown"),
            user_id=tenant_context.get("user_id", "unknown"),
            user_role=tenant_context.get("role", "patient"),
            session_id=tenant_context.get("session_id", "default"),
            request_id=tenant_context.get("request_id", "default"),
        )
        super().__init__(context)
        self.logger = logger.bind(agent=self.AGENT_NAME, tenant_id=context.tenant_id)
        self.runtime = AgentRuntime(settings=get_settings())
    
    async def assess_urgency(
        self,
        symptoms: List[str],
        patient_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Assess urgency based on symptoms.
        
        Args:
            symptoms: List of symptoms reported by patient
            patient_context: Additional patient context (age, gender, conditions)
            
        Returns:
            {
                "urgency": str,  # emergency/urgent/routine/self_care
                "confidence": float,
                "routing_recommendation": str,
                "red_flags": List[str],
                "disclaimer": str
            }
        """
        if not symptoms:
            raise ValueError("At least one symptom is required")
        
        self.logger.info("assessing_urgency", symptoms=symptoms)
        
        # Normalize symptoms to lowercase for matching
        normalized_symptoms = [s.lower().strip() for s in symptoms]
        all_symptoms_text = " ".join(normalized_symptoms)
        
        # Check for emergency symptoms
        red_flags = []
        urgency_score = 0  # 0=unknown, 1=self_care, 2=routine, 3=urgent, 4=emergency
        
        for symptom in normalized_symptoms:
            for emergency in self.EMERGENCY_SYMPTOMS:
                if emergency in symptom or symptom in emergency:
                    red_flags.append(f"Emergency indicator: {emergency}")
                    urgency_score = max(urgency_score, 4)
                    break
        
        # Check for urgent symptoms
        for symptom in normalized_symptoms:
            for urgent in self.URGENT_SYMPTOMS:
                if urgent in symptom or symptom in urgent:
                    if urgency_score < 4:  # Don't downgrade emergency
                        red_flags.append(f"Urgent indicator: {urgent}")
                        urgency_score = max(urgency_score, 3)
                    break
        
        # Check for self-care symptoms (only if no higher urgency)
        if urgency_score == 0:
            for symptom in normalized_symptoms:
                for self_care in self.SELF_CARE_SYMPTOMS:
                    if self_care in symptom or symptom in self_care:
                        urgency_score = max(urgency_score, 1)
                        break
        
        # Default to routine if no clear match
        if urgency_score == 0:
            urgency_score = 2
        
        # Map score to urgency level
        urgency_map = {
            1: "self_care",
            2: "routine",
            3: "urgent",
            4: "emergency",
        }
        urgency = urgency_map.get(urgency_score, "routine")
        
        # Calculate confidence based on match quality
        confidence = self._calculate_confidence(normalized_symptoms, red_flags)
        
        # Get routing recommendation
        routing = self._get_routing_recommendation(urgency, normalized_symptoms)
        
        # Generate disclaimer
        disclaimer = self._generate_disclaimer(urgency)
        
        result = {
            "urgency": urgency,
            "confidence": round(confidence, 2),
            "routing_recommendation": routing,
            "red_flags": list(set(red_flags)),  # Deduplicate
            "disclaimer": disclaimer,
        }
        
        self.logger.info(
            "urgency_assessment_complete",
            urgency=urgency,
            confidence=confidence,
            red_flags_count=len(red_flags),
        )
        
        return result
    
    async def recommend_department(
        self,
        symptoms: List[str],
        urgency: str
    ) -> Dict[str, Any]:
        """
        Recommend appropriate department/specialty.
        
        Args:
            symptoms: List of symptoms
            urgency: Urgency level from assess_urgency
            
        Returns:
            {
                "recommended_department": str,
                "alternative_departments": List[str],
                "confidence": float,
                "rationale": str
            }
        """
        if urgency == "emergency":
            return {
                "recommended_department": "emergency",
                "alternative_departments": [],
                "confidence": 1.0,
                "rationale": "Emergency symptoms require immediate attention at the Emergency Department"
            }
        
        # Score departments based on symptom matches
        department_scores: Dict[str, float] = {}
        normalized_symptoms = [s.lower() for s in symptoms]
        
        for symptom in normalized_symptoms:
            for keyword, dept in self.DEPARTMENT_ROUTING.items():
                if keyword in symptom:
                    department_scores[dept] = department_scores.get(dept, 0) + 1
        
        if not department_scores:
            # Default to general medicine if no clear match
            return {
                "recommended_department": "general_medicine",
                "alternative_departments": [],
                "confidence": 0.5,
                "rationale": "No specific specialty matched; general medicine can assess and refer as needed"
            }
        
        # Sort by score
        sorted_depts = sorted(
            department_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        recommended = sorted_depts[0][0]
        alternatives = [d[0] for d in sorted_depts[1:3]]  # Top 2 alternatives
        
        # Calculate confidence based on score differential
        total_score = sum(department_scores.values())
        confidence = sorted_depts[0][1] / total_score if total_score > 0 else 0.5
        
        rationale = f"Based on symptoms indicating {recommended.replace('_', ' ')} concerns"
        
        return {
            "recommended_department": recommended,
            "alternative_departments": alternatives,
            "confidence": round(min(confidence, 0.95), 2),
            "rationale": rationale
        }
    
    async def process(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None
    ) -> AgentResponse:
        """
        Process triage query.
        
        Args:
            query: Natural language query describing symptoms
            context: Additional context
            
        Returns:
            AgentResponse with triage assessment
        """
        start_time = __import__('time').time()
        
        try:
            # Extract symptoms from query (simplified NLP)
            symptoms = self._extract_symptoms(query)
            
            # Get patient context if provided
            patient_context = context.get("patient_context") if context else None
            
            # Assess urgency
            assessment = await self.assess_urgency(symptoms, patient_context)
            
            # Get department recommendation
            dept_recommendation = await self.recommend_department(
                symptoms,
                assessment["urgency"]
            )
            
            # Build response message
            message = self._build_response_message(assessment, dept_recommendation)
            
            processing_time = (__import__('time').time() - start_time) * 1000
            
            return AgentResponse(
                success=True,
                message=message,
                data={
                    "assessment": assessment,
                    "department_recommendation": dept_recommendation,
                    "symptoms_extracted": symptoms,
                },
                action_taken="triage_assessment",
                risk_level=RiskLevel.LOW,
                processing_time_ms=processing_time,
            )
            
        except Exception as e:
            self.logger.error("triage_processing_error", error=str(e))
            return AgentResponse(
                success=False,
                message=f"Unable to complete triage assessment: {str(e)}",
                risk_level=RiskLevel.MEDIUM,
            )

    async def process_request(self, request: Any):
        """Runtime-backed generic query handler for /api/ai/query flows."""
        return await self.runtime.query(
            agent_name=self.AGENT_NAME,
            query=request.query,
            session_id=request.session_id or self.context.session_id,
            context=request.context or {},
            tenant_id=self.context.tenant_id,
            user_id=self.context.user_id,
        )
    
    def _extract_symptoms(self, query: str) -> List[str]:
        """Extract symptoms from natural language query."""
        # Simple extraction - split by common delimiters
        # In production, this would use NLP/NER
        delimiters = [',', ';', 'and', 'with', 'plus']
        symptoms = [query]
        
        for delim in delimiters:
            new_symptoms = []
            for s in symptoms:
                parts = s.split(delim)
                new_symptoms.extend([p.strip() for p in parts if p.strip()])
            symptoms = new_symptoms
        
        # Filter out empty and very short strings
        return [s for s in symptoms if len(s) > 2]
    
    def _calculate_confidence(
        self,
        symptoms: List[str],
        red_flags: List[str]
    ) -> float:
        """Calculate confidence score for assessment."""
        base_confidence = 0.6
        
        # Increase confidence with more red flags
        base_confidence += min(len(red_flags) * 0.1, 0.3)
        
        # Increase confidence with clearer symptom descriptions
        for symptom in symptoms:
            if len(symptom) > 10:  # More detailed descriptions
                base_confidence += 0.05
        
        return min(base_confidence, 0.95)
    
    def _get_routing_recommendation(
        self,
        urgency: str,
        symptoms: List[str]
    ) -> str:
        """Get routing recommendation based on urgency."""
        routing_map = {
            "emergency": "ER_IMMEDIATE",
            "urgent": "URGENT_CARE_SAME_DAY",
            "routine": "SCHEDULE_APPOINTMENT",
            "self_care": "SELF_CARE_WITH_FOLLOWUP",
        }
        return routing_map.get(urgency, "SCHEDULE_APPOINTMENT")
    
    def _generate_disclaimer(self, urgency: str) -> str:
        """Generate appropriate medical disclaimer."""
        base_disclaimer = (
            "This assessment is for informational purposes only and does not constitute "
            "medical advice, diagnosis, or treatment. Always seek the advice of a qualified "
            "healthcare provider for any medical concerns."
        )
        
        if urgency == "emergency":
            return (
                f"{base_disclaimer} EMERGENCY: If you are experiencing a medical emergency, "
                "call emergency services (108) or go to the nearest emergency department immediately. "
                "Do not wait for online assessment."
            )
        elif urgency == "urgent":
            return (
                f"{base_disclaimer} Your symptoms suggest you should seek medical attention "
                "today. If symptoms worsen, go to the emergency department."
            )
        elif urgency == "routine":
            return (
                f"{base_disclaimer} Schedule an appointment with your healthcare provider "
                "within the next few days. Monitor symptoms and seek care if they worsen."
            )
        else:  # self_care
            return (
                f"{base_disclaimer} Your symptoms may be managed with self-care. "
                "Monitor your condition and consult a healthcare provider if symptoms persist "
                "or worsen after 48-72 hours."
            )
    
    def _build_response_message(
        self,
        assessment: Dict[str, Any],
        dept_recommendation: Dict[str, Any]
    ) -> str:
        """Build human-readable response message."""
        urgency = assessment["urgency"]
        confidence = assessment["confidence"]
        routing = assessment["routing_recommendation"]
        dept = dept_recommendation["recommended_department"]
        
        urgency_messages = {
            "emergency": (
                "🚨 EMERGENCY: Based on your symptoms, you need immediate medical attention. "
                "Please call emergency services (108) or go to the nearest emergency department right away."
            ),
            "urgent": (
                "⚠️ URGENT: Your symptoms require same-day medical attention. "
                f"Please visit urgent care or {dept.replace('_', ' ')} as soon as possible."
            ),
            "routine": (
                f"📅 ROUTINE: Your symptoms suggest a routine medical visit is appropriate. "
                f"Consider scheduling an appointment with {dept.replace('_', ' ')}."
            ),
            "self_care": (
                "🏠 SELF-CARE: Your symptoms may be manageable at home. "
                "Try rest, hydration, and over-the-counter remedies. Monitor your symptoms and "
                "seek medical care if they persist or worsen after 48-72 hours."
            ),
        }
        
        message = urgency_messages.get(urgency, urgency_messages["routine"])
        
        # Add red flags if any
        if assessment.get("red_flags"):
            red_flags_text = "\n".join([f"  • {flag}" for flag in assessment["red_flags"][:3]])
            message += f"\n\nKey indicators:\n{red_flags_text}"
        
        # Add disclaimer
        message += f"\n\n{assessment['disclaimer']}"
        
        return message
    
    async def _execute_read_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute read-only triage tools."""
        if tool_name == "assess_symptoms":
            return await self.assess_urgency(
                parameters.get("symptoms", []),
                parameters.get("patient_context")
            )
        elif tool_name == "recommend_department":
            return await self.recommend_department(
                parameters.get("symptoms", []),
                parameters.get("urgency", "routine")
            )
        raise ValueError(f"Unknown tool: {tool_name}")


# Register triage tools
@registry.register(
    name="assess_symptoms",
    description="Assess symptom urgency without diagnosis. Returns urgency level, routing recommendation, and red flags.",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="triage",
)
async def assess_symptoms(symptoms: List[str], patient_context: Optional[Dict] = None) -> Dict[str, Any]:
    """Tool for symptom assessment."""
    agent = TriageAgent({"id": "tool-tenant", "role": "patient"})
    return await agent.assess_urgency(symptoms, patient_context)


@registry.register(
    name="get_department_hours",
    description="Get department availability hours",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="triage",
)
async def get_department_hours(department: str) -> Dict[str, Any]:
    """Get department hours."""
    # Placeholder - in production, fetch from backend
    hours_map = {
        "emergency": {"open": "00:00", "close": "23:59", "days": "All days", "24_hour": True},
        "general_medicine": {"open": "09:00", "close": "18:00", "days": "Mon-Sat", "24_hour": False},
        "cardiology": {"open": "09:00", "close": "17:00", "days": "Mon-Fri", "24_hour": False},
        "orthopedics": {"open": "09:00", "close": "17:00", "days": "Mon-Sat", "24_hour": False},
        "pediatrics": {"open": "09:00", "close": "18:00", "days": "Mon-Sun", "24_hour": False},
    }
    
    default = {"open": "09:00", "close": "17:00", "days": "Mon-Fri", "24_hour": False}
    return hours_map.get(department, default)


@registry.register(
    name="recommend_specialty",
    description="Recommend medical specialty based on symptoms",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="triage",
)
async def recommend_specialty(symptoms: List[str], urgency: str = "routine") -> Dict[str, Any]:
    """Recommend medical specialty."""
    agent = TriageAgent({"id": "tool-tenant", "role": "patient"})
    return await agent.recommend_department(symptoms, urgency)
